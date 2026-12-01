// Supabase 연결 정보. 둘 다 "공개돼도 되는 값"이다 (publishable key).
// 데이터 보호는 DB의 RLS(본인 데이터만 접근) 정책이 맡는다. service_role / secret 키는 절대 여기에 넣지 않는다.
window.EN_CONFIG = {
  SUPABASE_URL: 'https://ofceqwunrihwykzcyqsi.supabase.co',
  SUPABASE_KEY: 'sb_publishable_Dg7LfGdNq8D7OUL5IxVTbg_xbMqjK2a',
  // ChatGPT "영어 표현장 도우미" 맞춤형 GPT 링크 (https://chatgpt.com/g/...). 비어 있으면 지침을 담은 새 대화를 연다.
  GPT_URL: '',
};
