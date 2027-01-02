# dsh-translate

> 전체 인터페이스를 원하는 언어로 번역합니다—자신의 DSH 모델을 사용하며 코드, 경로, 명령어, 고유명사는 그대로 유지합니다.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-translate
```

> 커뮤니티 플러그인이며 DeepSeek 공식 프로젝트와 무관합니다. 유일한 업스트림 저장소: `PerryLink/dsh-translate`.

![dsh-translate 실제 화면: DSH Web UI 플러그인 목록에서 활성화되었으며 오른쪽 하단에 플로팅 번역 버튼이 표시된 모습](docs/assets/dsh-translate-page-control-2026-12-13.png)

*실제 스크린샷(2026-12-13, DSH `dsh-v0.3.0-rc.1`): 격리된 프로필에 설치 및 활성화하면 오른쪽 하단에 플로팅 번역 버튼이 나타납니다.*

### 설치 후 첫 시도

> DSH Web UI 오른쪽 하단의 플로팅 번역 버튼을 눌러 전체 페이지를 번역(코드 블록과 경로 자동 보호)하고, 다시 눌러 원문으로 즉시 복원하세요.

## 소개

`dsh-translate`는 DeepSeek Harness Web GUI용 표시 계층 전체 페이지 번역 플러그인입니다. 브라우저에서 코드 블록, 인라인 코드, 파일 경로, 셸 명령어, URL, 식별자, 버전, 해시, 숫자, 제품명을 `⟦n⟧` 자리표시자로 먼저 마스킹한 뒤 호스트에 설정된 모델 라우트로 산문만 번역하고, 자리표시자를 복원해 DOM에 반영합니다. 번역 결과는 표시 계층과 브라우저 캐시에만 머무르며 세션 로그나 워크스페이스 파일을 수정하지 않습니다.

> 패키지 이전 안내: `0.3.0`부터 `dsh-translate`는 전체 페이지 번역 플러그인입니다. 기존 `0.2.x`의 공급자 파라미터 매핑 및 결정적 JSON 복구 기능은 `dsh-param-repair`(`1.0.0`)로 이전되었습니다. 구 설정 키(`repair.*`, `rosettaDataPath`)는 안전하게 무시됩니다.

## 빠른 시작

1. Web 프로필에 플러그인을 설치합니다:

```sh
dsh plugin --profile web add dsh-translate
```

2. DSH Web GUI를 새로고침하고 현재 프로필에 사용 가능한 `llm` 모델 라우트가 설정되어 있는지 확인합니다(또는 임의의 메시지를 한 번 보내 `request/header`를 생성합니다).
3. 오른쪽 하단 플로팅 번역 버튼을 클릭하면 번역이 시작되며, 다시 클릭하면 페이지 전체가 원문으로 복원됩니다.

> **적용 범위 및 비용 안내**: **DSH Web GUI**에서만 동작합니다(`dsh tui` 미지원). 번역 시 현재 모델 라우트의 토큰을 소비하므로 지연과 비용을 줄이려면 `reasoningEffort: "off"` 유지를 권장합니다.

## 핵심 기능

- **보호 구간 정밀 마스킹**: `code` / `pre`, 파일 경로, glob, 명령어와 인자, URL, 이메일, 환경 변수, 식별자, 버전, 해시, 숫자 및 내장/사용자 용어집의 제품명을 자동 보호합니다. 모델이 자리표시자를 변경·누락·추가하면 해당 세그먼트는 자동으로 원문을 유지합니다.
- **기존 모델 라우트 재사용**: 별도 API 키나 외부 공급자 없이 최근 `request/header` 라우트를 기본 재사용하며, `provider` / `model` 명시 지정과 `reasoningEffort: "off"`를 지원합니다.
- **부작용 없는 표시 계층과 로컬 캐시**: 원문을 메모리에 보관해 원클릭 복원이 가능하며, 번역문은 브라우저 `localStorage`(최대 600건)에 캐시되어 세션 기록이나 디스크를 건드리지 않습니다.
- **동적 및 숨김 콘텐츠 대응**: 스트리밍 중 350ms 유휴 시간 후 번역하고, `MutationObserver`로 React 재렌더링 노드를 캐시에서 즉시 보완합니다.

## 동작 원리

![dsh-translate 구조도: 브라우저가 DOM 보호 구간을 마스킹하고 호스트가 모델 라우트로 배치 번역한 뒤 브라우저가 자리표시자를 검증·복원하여 반영하는 흐름](docs/assets/dsh-translate-flow-v5-light.svg)

브라우저는 `translatePage` Typert 서비스를 통해 호스트에 `status`와 `translate` 요청을 보냅니다. 호스트는 `maxSegments` / `maxChars` 기준으로 배치 번역을 수행해 `translations[]`, `failed[]`, 라우트 상태를 반환하고, 브라우저는 자리표시자 무결성을 확인한 뒤 성공한 세그먼트만 DOM 텍스트 노드에 기록합니다.

## 명령어, 도구 및 UI

| 진입점 | 유형 | 설명 |
|---|---|---|
| 번역 / 원문 버튼 | Web 우측 하단 플로팅 컨트롤 | 전체 페이지 번역 및 원클릭 원문 복원, 사용 가능한 라우트가 없을 때 원인 안내 |
| `translatePage` (`status` / `translate`) | Typert 서비스 | 호스트 측 모델 라우트 상태 조회 및 배치 산문 번역 수행 |

## 구성

총 8개 설정 키 모두 Schemastery로 검증됩니다. 전체 설명과 예시는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `enabled` | `boolean` | `true` | 플러그인 전체 스위치(`false`이면 호스트 서비스 미마운트) |
| `targetLang` | `string` | `""` | 대상 언어(비워 두면 Web GUI 또는 브라우저 언어 따름) |
| `provider` / `model` | `string` | `""` | 선택적 명시 모델 라우트(둘 다 입력하거나 둘 다 비움) |
| `maxSegments` | `number` | `40` | 단일 모델 호출당 최대 세그먼트 수(1–200) |
| `maxChars` | `number` | `6000` | 단일 모델 호출당 최대 문자 수(200–40000) |
| `timeoutMs` | `number` | `60000` | 단일 번역 요청 타임아웃(밀리초, 1000–600000) |
| `reasoningEffort` | `'off' \| 'low' \| 'high' \| 'max'` | `'off'` | 번역 호출 추론 강도(비용 절감을 위해 기본 off) |
| `glossary` | `string[]` | `[]` | 원문 그대로 보존할 추가 고유명사 또는 사내 시스템명 목록 |

## 보안 경계, 권한 및 알려진 제한

- **데이터 및 자격 증명 경계**: API 키를 읽거나 저장하지 않으며 세션 로그, 워크스페이스 파일, DSH 설정을 수정하지 않습니다. 외부 전송은 마스킹된 산문만 사용자 설정 모델 공급자로 전달됩니다.
- **비텍스트 제한**: 이미지 내 텍스트, Canvas, PDF 미리보기에는 OCR을 수행하지 않습니다.
- **렌더링 동작**: React 재렌더링 시 아주 짧은 원문 깜빡임이 발생할 수 있으나 `MutationObserver`가 로컬 캐시에서 즉시 복원하며 추가 토큰을 쓰지 않습니다.

## 호환성

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 클라이언트 `web` · 프로토콜 `harness-profile` · 라이선스 `Apache-2.0`

## 확장 및 고급 설정

- **저비용 고속 모델 분리**: `provider`와 `model`을 명시하고 `reasoningEffort: "off"`를 유지하면 번역 트래픽을 주 추론 모델과 분리할 수 있습니다.
- **맞춤 보호 용어집**: `glossary`에 사내 시스템명, 제품 코드, 전문 용어를 추가해 오역을 방지할 수 있습니다.

## FAQ

**Q: 번역 버튼을 눌렀을 때 `no model route`가 표시됩니다.**
임의의 세션에서 메시지를 한 번 보내 `request/header`를 생성하거나, 플러그인 설정에서 `provider`와 `model`을 함께 지정하세요.

**Q: DSH 기본 다국어 UI를 대체하나요?**
아니요. 이 플러그인은 대화 본문과 서드파티 플러그인 문구의 동적 번역용이며 DSH 기본 UI 로케일과 함께 사용됩니다.

## 생태계 및 상호운용성

`dsh-translate`는 PerryLink DSH 플러그인 제품군에 속하며 `dsh-composer-history`, `dsh-output-styles` 등 Web 클라이언트 플러그인과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
