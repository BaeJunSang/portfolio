window.V2_WORKS['new-wave-2022'] = {
  title: 'NEW WAVE', sub: '18인 팀 · 1학년 영상 제작 총괄',
  tagline: '대학 본부 외벽에서 이틀간 상영한 대동제 영상',
  cat: ['cat-facade', '대학 본부 외벽에서 이틀간 상영'], mark: 'NEW WAVE',
  eyebrow: '06   /   2022 대동제   ·   V-CON',
  summary: '파도·사슴·고래 영상 세 편과 축제 타이틀을 만들었습니다. 관객이 아래에서 올려다볼 때 고래가 창과 기둥 사이로 지나가도록 경로를 그렸습니다.',
  spec: [['상영', '10월 6–7일 · 대학 본부 외벽'], ['현장', '매핑 보조, 음향 설정, 부스 운영과 촬영'], ['기록', '디마저널 제196호 표지 게재']],
  tools: ['After Effects', 'Illustrator', 'Photoshop', 'MadMapper'],
  hero: { src: '../assets/new-wave-2022/site-whale.webp', alt: '달을 향해 올라가는 고래를 대학 본부 외벽에 투사한 장면' },
  art: `
    <figure class="media" data-full>
      <div class="whale-frame"><div class="whale-film">
        <img src="assets/img/wave-moon.webp" fetchpriority="high" alt="보름달을 향해 헤엄치는 두 고래의 영상 원본">
      </div></div>
      <figcaption><b>영상 원본</b><span>달 아래 창의 위치 추정</span></figcaption>
    </figure>
    <figure class="media" data-full>
      <div class="whale-frame"><div class="whale-site">
        <img src="../assets/new-wave-2022/site-whale.webp" fetchpriority="high" alt="대학 본부 외벽에 투사한 고래. 달 아래 창의 왼쪽 모서리에 고래 머리가 닿는다">
      </div></div>
      <figcaption><b>대학 본부 외벽</b><span>창 왼쪽 모서리를 지나는 고래</span></figcaption>
    </figure>`,
  first: '현장 영상과 학보', second: ['#mapping', '세 장면 비교'],
  links: [['타이틀 투사 영상 보기 · 8초', 'assets/clips/wave-festival.mp4']],
  scenes: [
    { type: 'gallery', id: 'mapping', name: '원본과 현장', mark: 'MAPPING',
      eyebrow: '02   /   영상 원본과 대학 본부 상영 사진', h: '창과 기둥 사이로 <mark>이어지는 세 장면</mark>',
      items: [
        { src: '../assets/new-wave-2022/src-wave.webp', alt: '여러 겹의 파도와 왼쪽에 놓인 배의 키', b: '01   파도' },
        { src: '../assets/new-wave-2022/site-wave.webp', alt: '본부 건물의 창 아래 벽에 길게 투사한 파도', b: '창 아래로 번지는 물결', t: '파도의 윗선을 따라가면 창 아래 긴 벽에서 기둥까지 물빛이 이어집니다.' },
        { src: '../assets/new-wave-2022/src-deer.webp', alt: '푸른 숲속에서 흰 사슴이 걸어 나오는 원본 장면', b: '02   사슴' },
        { src: '../assets/new-wave-2022/site-deer.webp', alt: '대학 본부 창 사이로 흰 사슴이 보이는 상영 장면', b: '푸른 숲의 흰 사슴', t: '숲의 어두운 나무 사이로 창이 겹칩니다. 흰 사슴은 창 아래 밝은 벽에 보입니다.' },
        { src: '../assets/new-wave-2022/src-whale.webp', alt: '보름달 아래 하늘을 가로지르는 고래 원본 장면', b: '03   고래' },
        { src: '../assets/new-wave-2022/site-whale.webp', alt: '대학 본부에 보름달과 고래를 투사한 장면', b: '달빛을 따라가는 고래', t: '오른쪽 위 달을 향하는 고래가 창 사이의 벽을 따라 올라갑니다.' }
      ]
    },
    { type: 'gallery', id: 'process', name: '고래 제작 과정', mark: 'MOTION',
      eyebrow: '03   /   고래 제작 과정', h: '고래가 <mark>창 사이를 지나는 길</mark>',
      items: [
        { src: 'assets/img/wave-whale-study.webp', alt: '큰 푸른 고래가 밤하늘을 가로지르는 초기 일러스트', b: '큰 고래를 담은 초기 그림' },
        { video: 'assets/clips/wave-projection.mp4', poster: 'assets/img/wave-projection.webp', alt: '큰 고래의 지느러미가 외벽의 창을 지나가는 실제 초기 투사 영상', b: '초기 그림의 시험 투사', t: '고래 한 마리가 창 여러 칸을 가로지릅니다. 지느러미가 창 사이로 내려옵니다.' },
        { src: 'assets/img/wave-sky.webp', alt: '고래를 얹기 전, 오른쪽에 달이 있는 보랏빛 하늘의 일러스트 원본', b: '완성 영상의 달빛 배경' },
        { video: 'assets/clips/wave-whales.mp4', poster: 'assets/img/wave-moon.webp', alt: '달을 향하는 작은 고래와 위에서 내려오는 큰 고래를 담은 완성 영상의 일부', b: '완성 영상 · 1분 55초부터 10초', t: '작은 고래 두 마리는 달을 향해 올라가고 큰 고래는 화면 위에서 내려옵니다.' }
      ]
    },
    { type: 'proof', id: 'proof', name: '상영 기록', mark: 'FESTIVAL',
      eyebrow: '04   /   2022 대동제 상영 기록', h: '학보 표지에 실린 <mark>축제의 밤</mark>',
      items: [
        { src: '../assets/new-wave-2022/final.webp', alt: '대학 본부 앞에서 찍은 NEW WAVE 타이틀 상영 장면', b: '10월 6일과 7일 저녁 7시, 대학 본부', t: 'MadMapper로 영상의 위치를 외벽에 맞추는 일을 돕고 음향을 설정했습니다. 상영 중에는 부스를 지키며 현장을 촬영했습니다.' },
        { src: '../assets/new-wave-2022/journal.webp', alt: '외벽 상영 사진을 실은 디마저널 196호 표지', b: '디마저널 제196호', t: '2022년 11월 3일 발행' }
      ]
    },
    { type: 'gallery', id: 'records', name: '별도 참여', mark: 'RECORDS',
      eyebrow: '05   /   별도 참여', h: '다른 현장에서 맡은 <mark>프로젝터 설치와 화면 조정</mark>',
      items: [
        { src: '../assets/records/lounge.webp', alt: '라운지의 긴 실내 벽에 투사한 불꽃놀이', b: '라운지 벽면', t: '프로젝터 위치와 거리를 정해 초점과 밝기를 맞췄습니다. MadMapper로 벽면에 영상을 정렬했습니다.' },
        { src: '../assets/records/tea.webp', alt: '보성 녹차밭 야외 천막에 투사한 무늬', b: '보성 녹차밭', t: '천막에 투사할 프로젝터 두 대를 설치하고 전원 공급과 장비 연결 문제에 대응했습니다.' }
      ]
    }
  ]
};
