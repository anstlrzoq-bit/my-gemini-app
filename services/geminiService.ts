import { GoogleGenAI } from "@google/genai";

// The API_KEY is guaranteed to be set in the execution environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildPrompt = (reservationText: string): string => {
  const now = new Date();
  const currentDateInfo = `현재 날짜: ${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${['일', '월', '화', '수', '목', '금', '토'][now.getDay()]}요일)`;

  return `
${currentDateInfo}

[입력 데이터]
${reservationText}

[출력 형식 가이드]
1. 각 객실의 투숙 날짜별로 한 줄씩 출력 (예: 2박이면 2줄 출력)
   형식: YYYY년 MM월 DD일; [고객명]; [코드]; [금액/선결]; [N]박/[퇴요일]; [고객명] ([채널]/[타입]) MM/DD~MM/DD [퇴요일]/[N]박
2. 요약 섹션
[M/D(요일)~M/D(요일) N박]
요청사항내용
`;
};

export const processReservationWithGemini = async (reservationText: string): Promise<string> => {
  const prompt = buildPrompt(reservationText);
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: `당신은 숙박 예약 데이터를 정해진 형식으로 변환하는 전문 데이터 추출 AI입니다.

[출력 구조 지침]
- 예약된 모든 객실과 모든 날짜에 대해 각각 한 줄씩 출력하십시오.
- 예: 14박 예약 -> 반드시 14줄 출력.
- **중요: 출력 결과가 아무리 길더라도 절대 생략, 요약, 또는 중간에 멈추지 마십시오.** 마지막 날짜까지 모든 행을 하나하나 끝까지 작성해야 합니다.

[핵심 규칙]
1. 객실 타입 판정: Twin/트윈 -> 트윈, VIP -> VIP, Suite/스위트 -> 스위트, Premium/프리미엄 -> 프리미엄, 그 외(Double, Deluxe, Standard 등) -> 디럭스.
2. 객실 수 판정: 
   - 이메일 본문에 명시된 실제 예약 객실 수를 기준으로 합니다. 
   - **주의**: "1 of 2 rooms"와 같은 문구는 단순히 다객실 예약 중 하나임을 의미할 뿐이므로, 현재 입력된 내용이 해당 1개 객실에 대한 것이라면 1객실로 처리하십시오. 
   - 2객실 이상인 경우에만 '/[N]객실' 표기 (예: 익스피디아/디럭스/2객실). 1객실은 생략.
3. 금액 기재 규칙:
   - **아고다(Agoda), 트립닷컴(Trip.com)**: 
     - 이메일에 명시된 **일별 요금(Sell Rate)**을 모든 날짜에 기재하십시오.
     - 모든 행에 요금을 적어야 총금액 계산이 맞습니다.
   - **부킹닷컴(Booking.com), 익스피디아(Expedia), 및 기타 채널**:
     - **각 객실의 첫 번째 날**에만 '총 요금 - 수수료'인 **정산금액(Net Rate)**을 기재하십시오. 
     - 해당 객실의 나머지 모든 연박 날짜는 **'선결'**로 기재하십시오.
     - 다객실인 경우에도 각 객실의 첫 번째 날에 각각의 정산금액을 기재합니다.
4. 코드(Code) 규칙:
   - 각 객실의 '첫 번째 날': 디럭스면 '14', 그 외는 '14/타입'
   - 각 객실의 '연박 날짜': 디럭스면 '연박', 그 외는 '연박/타입'
5. 날짜 및 요일: 체크아웃 날짜의 요일을 '수퇴', '토퇴' 식으로 표기.
6. 요약 섹션: 맨 마지막에 [날짜 범위]와 요청사항을 줄바꿈으로 구분하여 출력. 외국어로 된 요청사항은 반드시 한국어로 번역하여 출력하십시오. 요청사항이 없으면 '없음'이라고 적으십시오.
   형식:
   [M/D(요일)~M/D(요일) N박]
   요청사항내용
   (아고다/트립닷컴의 경우, 정산금액(Net Rate)이 있으면 요약 섹션 마지막에 '정산금액: [금액]'을 추가하십시오.)

7. 금지 사항: 정해진 포맷 외의 설명이나 불필요한 숫자를 절대 추가하지 마십시오.`,
        temperature: 0.1,
        topP: 0.95,
        maxOutputTokens: 20000,
      }
    });
    
    const text = response.text;
    
    if (!text) {
      if (response.candidates && response.candidates.length > 0) {
        const finishReason = response.candidates[0].finishReason;
        if (finishReason === 'SAFETY') throw new Error("SAFETY_BLOCKED");
      }
      throw new Error("EMPTY_RESPONSE");
    }

    return text.trim();
  } catch (error: any) {
    console.error("Gemini API Error Detail:", error);
    let errorMessage = "예약 정보를 처리하는 중 오류가 발생했습니다.";
    const errorString = String(error.message || error).toLowerCase();
    const status = error.status || (error.response?.status);

    if (status === 401 || status === 403 || errorString.includes('api_key') || errorString.includes('unauthorized')) {
      errorMessage = "API 키 인증에 실패했습니다. 유효한 API 키가 설정되어 있는지 확인해 주세요.";
    } else if (status === 429 || errorString.includes('quota') || errorString.includes('limit')) {
      errorMessage = "요청 한도가 초과되었습니다. 잠시 후 다시 시도해 주세요.";
    } else if (errorString.includes('safety') || errorString.includes('blocked')) {
      errorMessage = "안전 정책에 의해 차단되었습니다. 예약 메일의 내용을 확인해 주세요.";
    } else if (status >= 500 || errorString.includes('server') || errorString.includes('overloaded')) {
      errorMessage = "서버 과부하로 인해 응답할 수 없습니다. 잠시 후 다시 시도해 주세요.";
    } else if (errorString.includes('network') || errorString.includes('fetch')) {
      errorMessage = "네트워크 연결이 불안정합니다. 인터넷 상태를 확인해 주세요.";
    } else if (errorString === "empty_response") {
      errorMessage = "AI로부터 결과값을 받지 못했습니다. 예약 내용 형식을 확인해 주세요.";
    } else {
      errorMessage = `오류가 발생했습니다: ${error.message || "알 수 없는 오류"}`;
    }

    throw new Error(errorMessage);
  }
};