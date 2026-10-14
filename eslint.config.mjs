import nextVitals from 'eslint-config-next/core-web-vitals'
import betterTailwind from 'eslint-plugin-better-tailwindcss'
import unicorn from 'eslint-plugin-unicorn'
import tseslint from 'typescript-eslint'

// 규칙의 근거: docs/constants.md §5, docs/structure.md §4·§5, docs/style.md §1
const BAN_TYPES = [
  { selector: 'TSAnyKeyword', message: 'any 금지: 구체 타입을 쓴다' },
  { selector: 'TSUnknownKeyword', message: 'unknown 금지: zod로 파싱해 타입을 얻는다' },
  { selector: 'TSEnumDeclaration', message: 'enum 금지: as const 객체를 쓴다' },
]

const BAN_LITERALS = [
  { selector: 'JSXText[value=/\\S/]', message: '화면 문구는 shared/messages에 둔다' },
  {
    selector:
      'JSXAttribute[name.name=/^(placeholder|aria-label|alt|title)$/] > Literal[value=/\\S/]',
    message: '화면 문구는 shared/messages에 둔다',
  },
  {
    selector: 'BinaryExpression[operator=/^[!=]==$/] > Literal[raw=/^[\'"`]/]',
    message: '문자열 비교 값은 상수로 둔다',
  },
  {
    selector:
      ':not(ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, TSLiteralType) > Literal[value=/^\\/(?!\\/)/]',
    message: '경로는 shared/config/routes·endpoints 또는 shared/constants/assets에 둔다',
  },
]

const VALUE_FILES = [
  'src/shared/config/**',
  'src/shared/constants/**',
  'src/shared/messages/**',
  'src/proxy.ts',
]
const TEST_FILES = ['src/**/*.test.{ts,tsx}', 'src/shared/test/**']
const VENDOR_UI = ['src/shared/ui/**']

export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'next-env.d.ts',
      'coverage/**',
      '.claude/**',
    ],
  },
  ...nextVitals,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { unicorn, 'better-tailwindcss': betterTailwind },
    settings: { 'better-tailwindcss': { entryPoint: 'src/app/globals.css' } },
    rules: {
      '@typescript-eslint/no-explicit-any': [
        'error',
        { fixToUnknown: false, ignoreRestArgs: false },
      ],
      '@typescript-eslint/no-unsafe-type-assertion': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',
      '@typescript-eslint/no-magic-numbers': [
        'error',
        { ignore: [0, 1, -1], ignoreTypeIndexes: true },
      ],
      'no-restricted-syntax': ['error', ...BAN_TYPES, ...BAN_LITERALS],
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'env는 shared/config/env.ts에서만 읽는다' },
      ],
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['../../*'], message: '두 단계 이상 상대 경로 대신 @/를 쓴다' }] },
      ],
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'max-depth': ['error', 3],
      'max-params': ['error', 3],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        { restrict: [{ pattern: '\\[.+\\]', message: '임의값 대신 globals.css 토큰을 쓴다' }] },
      ],
    },
  },
  {
    files: VALUE_FILES,
    rules: {
      'no-restricted-syntax': ['error', ...BAN_TYPES],
      '@typescript-eslint/no-magic-numbers': 'off',
      // 화이트리스트 같은 데이터 표는 한 파일에서 한눈에 보는 편이 낫다. 줄 수 제한은 로직 파일에만 건다
      'max-lines': 'off',
    },
  },
  { files: ['src/shared/config/env.ts'], rules: { 'no-restricted-properties': 'off' } },
  {
    files: TEST_FILES,
    rules: {
      'no-restricted-syntax': ['error', ...BAN_TYPES],
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
  {
    // shadcn이 생성한 코드: 클래스 문자열과 상수는 생성 결과를 그대로 둔다 (any·unknown·단언 금지는 그대로 적용)
    files: VENDOR_UI,
    rules: {
      'no-restricted-syntax': ['error', ...BAN_TYPES],
      '@typescript-eslint/no-magic-numbers': 'off',
      'better-tailwindcss/no-restricted-classes': 'off',
    },
  },
  {
    files: ['*.config.{mjs,mts,ts}'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    // 도구 설정 파일은 앱 코드가 아니므로 문구·상수 규칙을 적용하지 않는다
    files: ['*.config.{mjs,mts,ts}'],
    rules: {
      'no-restricted-syntax': ['error', ...BAN_TYPES],
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
)
