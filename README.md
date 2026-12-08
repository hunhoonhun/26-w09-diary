# jh · 감정 일기

## 소개

장지훈의 감정 일기는 오늘의 감정을 선택하고 짧은 일기를 기록하는 React + Supabase 웹앱입니다. 감정별 필터, 날짜 표시, 삭제, 로딩·오류·빈 상태를 제공합니다.

## 데이터와 보안

일기 데이터는 Supabase의 `diaries` 테이블에서 조회·추가·삭제합니다. 환경 변수는 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_PUBLISHABLE_KEY`를 사용하며, 기존 설정과의 호환을 위해 `VITE_SUPABASE_ANON_KEY`도 읽습니다. 서비스 역할 키는 프론트엔드에 넣지 않습니다.

수업용 RLS 정책이 공개 읽기·쓰기·삭제를 허용한다면 누구나 기록을 볼 수 있으므로 실제 개인 일기를 입력하지 마세요. Supabase 접속 정보가 제공되지 않아 실제 DB 연결과 스마트폰 간 동기화는 확인하지 않았습니다.

## 실행

1. `npm install`
2. `.env.example`을 `.env.local`로 복사하고 본인의 Supabase URL과 publishable key를 입력합니다.
3. Supabase에 `diaries` 테이블과 수업용 정책을 설정합니다.
4. `npm run dev`

환경변수가 없으면 앱은 네트워크 요청을 보내지 않고 설정 안내를 표시합니다. 현재 로컬 미리보기는 `http://127.0.0.1:5209/`에서 확인할 수 있습니다.

## 검증 및 배포

- `npm run build`: 통과
- `npm run lint`: 실행 환경의 Application Control 정책이 Oxlint 네이티브 실행 파일을 차단해 완료하지 못함
- GitHub Pages: https://hunhoonhun.github.io/26-w09-diary/
- Netlify: https://jh-26-w09-diary.netlify.app/ (공개 배포 완료)
- Supabase 환경변수가 배포 환경에 설정되지 않아 실제 데이터 저장·동기화는 미검증입니다. 페이지에서는 설정 안내가 표시될 수 있습니다.
