# 배포와 브랜치

## 1. 브랜치 규칙

| 브랜치 | 뜻 | 누가 바꾸나 | CI/CD |
| --- | --- | --- | --- |
| `dev` | **기본 브랜치.** 모든 작업이 여기로 모인다 | 직접 커밋, 또는 작업 브랜치를 `--no-ff`로 병합 | `ci` (typecheck · lint · test) |
| `main` | **사용자에게 보이는 것.** push되는 순간 운영에 나간다 | `dev → main` PR 병합으로만 | `guard` → `ci` → 이미지 → .7 블루·그린 전환 |

### main 배포 규칙 (함부로 배포하지 않는다)

1. **`main`에 직접 커밋·push·force-push하지 않는다.** 사람도 에이전트도 같다. 에이전트는 사용자가 그 PR의 병합을 명시적으로 요청했을 때만 병합한다.
2. `main`에 들어가는 길은 **`dev → main` PR 하나뿐**이다. 다른 브랜치에서 `main`으로 PR을 열지 않는다.
3. 병합 전에 확인한다.
   - PR의 `ci`가 통과했다.
   - PR 본문에 무엇이 사용자에게 나가는지와 되돌리는 법을 적었다.
   - `dev`를 로컬에서 `pnpm build && pnpm start`로 한 번 열어 봤다 (화면이 바뀐 경우).
4. 병합은 **Create a merge commit**만 쓴다. squash·rebase는 저장소 설정에서 꺼 두었다. `dev`와 `main`의 이력이 갈라지지 않게 하기 위해서다.
5. 병합 뒤 `dev` 브랜치를 지우지 않는다 (저장소 설정 `delete_branch_on_merge = false`).
6. 업무 시간 밖, 사용자가 몰리는 시간에는 병합하지 않는다. 무중단이어도 새 코드의 버그는 막지 못한다.

- 이 규칙은 `deploy.yml`의 `guard` job이 강제한다. push된 `main` 커밋이 **병합된 `dev → main` PR**에서 오지 않았으면 배포하지 않고 실패한다.
- GitHub 브랜치 보호(ruleset)는 private 저장소라 무료 플랜에서 쓸 수 없다. 그래서 `guard`가 대신한다. Pro로 올리면 `main`에 PR 필수 + `verify` 통과 필수 ruleset을 추가한다.
- 되돌리기는 §5. 급하면 서버에서 `rollback`(수 초), 그다음 `dev`에서 revert → PR.

## 2. 흐름

```
내 PC ──push──▶ dev ──PR(merge commit)──▶ main
                 │                          │
               ci.yml                    deploy.yml
                                         ├ guard    : dev → main PR 병합 커밋인지 확인
                                         ├ verify   : ci.yml 재사용 (GitHub 러너)
                                         ├ image    : docker build → ghcr.io/softwayapp/ai-sigway-front:{latest, sha}
                                         └ release  : .7 self-hosted 러너 → blue-green.sh deploy <sha>
```

- 빌드는 GitHub 러너에서 한다. .7은 2 vCPU · RAM 3GB라 `next build`를 하지 않는다.
- .7 러너는 GitHub로 **나가는 연결만** 쓴다. 외부에서 .7로 들어오는 포트를 열지 않는다.
- 수동 재배포는 Actions → deploy → Run workflow (main에서만, `guard`가 확인).

## 3. 무중단 배포 (블루·그린)

### 길 두 개: 화면은 Next, `/api/*`는 backend로 바로

```
ztc ──▶ .7:13000 ai_sigway-proxy ─┬─ /api/*  ──▶ GPU 192.168.10.150:4000 (backend.conf, Next를 거치지 않음)
                                    └─ 나머지 ──▶ web-blue / web-green (Next)
```

- Next rewrite는 요청 본문을 10MB까지만 넘긴다(넘으면 500, 실측). 그래서 운영의 `/api/*`는 nginx가 backend로 바로 보낸다. 같은 출처라 쿠키·CORS는 그대로다.
- 업로드: `client_max_body_size 110m`(backend 문서 상한 100MB + 여유), `proxy_request_buffering off`로 본문을 모아 두지 않고 흘려보낸다. 실측: 30MB·105MB가 바이트 그대로 도착, 115MB는 413.
- AI 응답 스트리밍: `proxy_buffering off`, 읽기·쓰기 제한 300초.
- backend 주소는 `proxy/backend.conf` 한 곳이다(빌드 변수 `BACKEND_ORIGIN`과 같은 값).

### 블루·그린

```
ztc ──▶ .7:13000 ── ai_sigway-proxy (nginx, 멈추지 않음)
                        │ upstream.conf
                        ├──▶ web-blue  :3000   ← 활성 (트래픽 받음)
                        └──▶ web-green :3000   ← 대기 (새 버전이 여기 뜸)
```

`scripts/blue-green.sh deploy <sha>`가 하는 일:

| 단계 | 하는 일 | 실패하면 |
| --- | --- | --- |
| 1 | 쉬는 색(예: green)에 새 이미지를 띄운다. 활성 색은 건드리지 않는다 | green을 멈추고 끝. 사용자 영향 없음 |
| 2 | green이 `healthy`가 될 때까지 기다린다 (최대 120초) | 같음 |
| 3 | `upstream.conf`를 green으로 바꾸고 `nginx -t` → `nginx -s reload` | 설정을 되돌리고 끝. 트래픽은 blue 그대로 |
| 4 | proxy를 거쳐 `/login` 확인, `proxy/active`에 green 기록 | 같음 |
| 5 | blue에 남은 요청을 30초 기다린 뒤 blue를 **멈춘다**(지우지 않음) | — |

- `nginx -s reload`는 graceful이다. 새 요청은 새 worker가 green으로 보내고, 처리 중인 요청은 옛 worker가 blue에서 끝까지 마친다. 그래서 끊기는 요청이 없다.
- 확인 결과(로컬): 요청을 계속 보내면서 blue→green→blue→rollback을 했을 때 **632건 모두 200**.
- proxy 컨테이너는 배포 때 다시 만들지 않는다. `nginx.conf`·`allow.conf`가 바뀌면 reload로만 반영된다. `compose.yml`의 proxy 정의(이미지·포트)를 바꾸는 일은 proxy 재시작이 필요하므로 별도 작업으로 공지 후 한다.
- 이 폴더에서 `docker compose up -d`를 맨손으로 돌리지 않는다. 활성 색이 다시 만들어질 수 있다. 전환은 항상 `blue-green.sh`로 한다.

## 4. 서버 (.7 softway-api-server)

| 항목 | 값 |
| --- | --- |
| 배포 폴더 | `/home/ubuntu/projects/ai_sigway` (sororo 등 다른 프로젝트와 따로) |
| 배포 때 덮어쓰는 것 | `compose.yml`, `blue-green.sh`, `proxy/nginx.conf`, `proxy/allow.conf`, `proxy/backend.conf` |
| 서버가 가진 상태 | `.env`(값·색별 태그), `proxy/upstream.conf`, `proxy/active` — 배포가 덮어쓰지 않는다 |
| 컨테이너 | `ai_sigway-proxy`(192.168.10.7:13000 → 8080), `ai_sigway-web-blue`, `ai_sigway-web-green` |
| 러너 | `runner/`, 이름 `ai-sigway-7`, 라벨 `ai-sigway`, pm2 `ai_sigway-runner`, 재부팅 시 crontab `@reboot` |
| 들어오는 길 | `ztc`(192.168.10.53) HAProxy `ai.sigway.net` → `.7:13000` 하나뿐 |

- 11000 포트는 `ztc`의 `sororo-api.beststory.net`이 가리키므로 쓰지 않는다.
- **접근 제한은 `proxy/allow.conf`(nginx)가 한다.** `ztc`(192.168.10.53)와 .7 자신만 허용하고 나머지는 403이다. Docker가 공개한 포트는 firewalld `public` 존을 거치지 않으므로 firewalld 규칙은 쓰지 않는다.

## 5. 서버에서 직접 할 일

```bash
cd ~/projects/ai_sigway
docker compose ps                         # 상태: 활성 색과 proxy가 Up(healthy)
cat proxy/active                          # 지금 트래픽을 받는 색
docker compose logs -f proxy web-blue     # 로그
bash blue-green.sh rollback               # 멈춰 둔 이전 버전으로 무중단 되돌리기 (수 초)
pm2 logs ai_sigway-runner                 # 러너 로그
```

- `rollback`은 직전 버전 하나만 되돌린다. 더 이전 버전은 `bash blue-green.sh deploy <커밋 sha>`(GHCR에 sha 태그가 남아 있다).
- 서버에서 되돌렸으면 `dev`에서도 revert하고 PR로 `main`에 올린다. 안 하면 다음 배포가 버그를 다시 내보낸다.

## 6. 값 (env)

| 이름 | 어디에 | 언제 쓰이나 | 기본값 |
| --- | --- | --- | --- |
| `BACKEND_ORIGIN` | GitHub repo variable | **빌드 때.** `/api/*` rewrite 대상이 여기서 확정된다 | `http://192.168.10.150:4000` |
| `BACKEND_ORIGIN` | .7 `.env` | 실행 때. 서버 컴포넌트의 세션 조회 | compose 기본값과 같음 |
| `BLUE_TAG` / `GREEN_TAG` | .7 `.env` | 색별 이미지 태그. `blue-green.sh`만 쓴다 | `latest` |

- backend 주소를 바꾸면 repo variable을 고치고 **다시 빌드**해야 한다. .7의 `.env`만 바꾸면 rewrite는 그대로다.

## 7. ztc (HAProxy) 연결

`ai.sigway.net` → `.7:13000`. ztc는 운영 중인 공용 프록시(Ubuntu 18.04, HAProxy 1.8)라 아래 순서를 지키고, 각 단계에서 `haproxy -c`가 통과하지 않으면 멈춘다.

2~5단계는 ztc의 `~/ai-sigway-haproxy.sh`가 한 번에 한다(`sudo bash ~/ai-sigway-haproxy.sh`). 단계마다 검사하고, 실패하면 기존 설정을 그대로 두고 멈춘다. 여러 번 돌려도 같은 결과다.

1. DNS: Cloudflare(`sigway.net`)에 `ai` A → `61.42.20.20` (ztc 공인 IP, `discon.kr`과 같음). **Proxy status는 DNS only(회색 구름)**로 둔다. TLS는 ztc가 끝낸다.
2. 인증서 (기존 방식: certbot standalone, http-01, 포트 8888 — `letsencrypt_backend`가 받는다)
   ```bash
   sudo certbot certonly --standalone --http-01-port 8888 -d ai.sigway.net --non-interactive --agree-tos
   sudo sh -c 'cat /etc/letsencrypt/live/ai.sigway.net/fullchain.pem /etc/letsencrypt/live/ai.sigway.net/privkey.pem > /etc/haproxy/certs/ai.sigway.net.pem && chmod 600 /etc/haproxy/certs/ai.sigway.net.pem'
   ```
3. `/etc/haproxy/haproxy.cfg` (백업 먼저: `sudo cp haproxy.cfg haproxy.cfg.bak-$(date +%F)`)
   ```haproxy
   frontend https
       bind *:443 ssl crt /etc/haproxy/certs/discon.kr.pem crt /etc/haproxy/certs/ai.sigway.net.pem
       acl ai_sigway hdr(host) -i ai.sigway.net
       use_backend ai_sigway_server if ai_sigway

   backend ai_sigway_server
       option forwardfor
       http-request set-header X-Forwarded-Proto https
       option httpchk GET /login HTTP/1.1\r\nHost:\ ai.sigway.net
       http-check expect status 200
       server web1 192.168.10.7:13000 check inter 5s fall 3 rise 2
   ```
   - 헬스체크는 **반드시 `HTTP/1.1` + `Host`**를 보낸다. HAProxy 1.8 기본(HTTP/1.0, Host 없음)이면 nginx가 400을 돌려주고, 서버가 DOWN으로 빠져 503이 된다.
   - Ubuntu 18.04의 awk(mawk)는 `[[:space:]]`를 모른다. 설정을 스크립트로 고칠 때는 `[ \t]`를 쓴다.
4. `sudo haproxy -c -f /etc/haproxy/haproxy.cfg` → `sudo systemctl reload haproxy` (**restart 금지**: 다른 서비스가 끊긴다)
5. `/etc/cron.daily/cert_renew_safe.sh`의 `DOMAINS`에 `"ai.sigway.net"` 추가
6. 확인: `curl -I https://ai.sigway.net/login` → 200, 인증서 CN이 `ai.sigway.net`

## 8. 확인

| 단계 | 명령 | 기대 |
| --- | --- | --- |
| .7 안 | `docker exec ai_sigway-proxy wget -qO- http://127.0.0.1:8080/login` | HTML |
| ztc → .7 | ztc에서 `curl -I http://192.168.10.7:13000/login` | 200 |
| 차단 | 다른 사내 PC에서 같은 주소 | 403 |
| 외부 | `https://ai.sigway.net/login` | 200 (§7 뒤) |
