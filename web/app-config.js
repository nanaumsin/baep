/* 배프 앱 모드 — 다른 파일보다 먼저 읽혀요 (index.html · admin.html · board.html · kiosk.html)

   'demo' : 발표·시연용 (지금 값)
            - 시연 계정 baeum / friend / admin (비밀번호 1234) 으로 들어갈 수 있어요.
              시연 계정은 이 기기 안에서만 움직이고, 서버·Firestore 에는 아무것도 쓰지 않아요.
            - 화면 아래 '시연용' 막대·버튼, 로그인 화면의 시연 계정 안내, '먼저 둘러볼게요' 버튼이 보여요.
            - 진짜 회원가입·로그인·결제도 그대로 서버로 해요.
   'live' : 실제 서비스
            - 시연 계정이 없어요 (baeum / friend / admin 으로 로그인할 수 없어요).
            - 시연 막대·시연 버튼·시연 안내·'시연:' 링크가 모두 숨겨져요.
            - 운영자 화면은 admin.html 로만 들어가요.

   실제 사용자에게 내보낼 때는 아래 값을 'live' 로 바꿔요. */
window.BAEP_MODE = 'demo';

/* 택시 부르기 연습(taxi.html)의 카카오맵 키
   카카오 개발자 콘솔 › 배프 앱 › 플랫폼 키 › JavaScript 키
   (REST 키가 아니에요. 비워 두면 그림 지도로 연습해요.
    JavaScript SDK 도메인에 https://nanaumsin.github.io 와 https://appassets.androidplatform.net 를 등록해야 지도가 떠요) */
window.BAEP_KAKAO_JS_KEY = '1ed386eca684069e65bad635e28a2636';

/* 혼자 연습 › 키오스크 주문 연습 주소 (동림님 깃허브 키오스크 연습장)
   주소를 넣으면 앱 안에서 그 페이지를 열어요. 비워 두면 앱에 들어 있는 키오스크 연습(practice.html)으로 열어요.
   예) 'https://아이디.github.io/저장소이름/' */
window.BAEP_KIOSK_URL = '';

(function () {
  var m = window.BAEP_MODE === 'live' ? 'live' : 'demo';
  window.BAEP_MODE = m;
  try { document.documentElement.classList.add('baep-' + m); } catch (e) {}
})();
