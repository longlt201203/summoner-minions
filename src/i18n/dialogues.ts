export type Expression = 'smile' | 'happy' | 'serious' | 'alert' | 'worried' | 'shocked' | 'gentle' | 'joy';

export interface DialogueLine {
  speaker: 'hero' | 'cat';
  face: Expression;
  text: string;
}

export const an = (face: Expression, text: string): DialogueLine => ({ speaker: 'hero', face, text });
export const mun = (text: string, face: Expression = 'smile'): DialogueLine => ({ speaker: 'cat', face, text });

/** Shown once, before the level is first played. */
export const INTRO: Record<string, DialogueLine[]> = {
  l1: [
    an('gentle', 'Buổi sáng ở Thung Lũng Sao Khuê lúc nào cũng thơm mùi bánh nướng…'),
    mun('Nguyệt An. Kết giới vừa rung. Có thứ gì đó đang bò tới từ bìa rừng.'),
    an('alert', 'Quái vật ư? Kết giới đã yên ổn suốt trăm năm rồi mà!'),
    mun('Bà ngoại để lại quyển sách triệu hồi cho cậu, chứ không phải để kê bàn.', 'worried'),
    an('serious', 'Được. Đốm Linh, Bạch Hồ, Gộc… Hãy đáp lời ta!'),
  ],
  l2: [
    an('smile', 'Thạch Vệ chịu thức dậy rồi! Có ông ấy đứng chắn, mọi người sẽ an toàn hơn.'),
    mun('Đặt ông ấy phía trước, còn kẻ yếu ớt đứng sau. Như cậu và tớ vậy.'),
    an('worried', 'Khoan, ai là kẻ yếu ớt cơ?'),
  ],
  l3: [
    mun('Nghe thấy không? Tiếng cánh dơi. Chúng sẽ bay qua đầu Thạch Vệ.'),
    an('serious', 'Vậy thì Bạch Hồ và Hỏa Long sẽ lo bầu trời.'),
    mun('Lửa gặp băng thì tan chảy. Thử cho hai đứa đánh cùng một mục tiêu xem.'),
  ],
  l4: [
    an('shocked', 'Mặt đất rung… Dấu chân này to bằng cái giếng làng!'),
    mun('Gấu Cú Chúa. Bình thường nó hiền lắm. Có gì đó đã làm nó phát điên.'),
    an('serious', 'Chúng ta sẽ ngăn nó lại, rồi tìm ra nguyên nhân.'),
  ],
  l5: [
    an('worried', 'Sương ở đầm lầy có màu tím. Nó đến từ phía vực thẳm.'),
    mun('Chó lửa rất sợ băng. Chặn chúng sớm, đừng để chúng lấy đà.'),
  ],
  l6: [
    an('smile', 'Đẹp quá… Những đốm sáng xanh kia là đom đóm à?'),
    mun('Đom đóm không có xúc tu.', 'shocked'),
    an('alert', 'Chúng đang chữa lành cho quái vật! Phải hạ chúng trước!'),
  ],
  l7: [
    mun('Cây ngàn năm đang héo. Nọc của lũ sứa đã ngấm xuống rễ.'),
    an('serious', 'Bà từng trồng cây này. Tớ sẽ không để nó chết.'),
  ],
  l8: [
    an('alert', 'Tượng đá… Khoan, đây là linh thú thật!'),
    mun('Tử Xà Vương hóa đá mọi thứ nó nhìn. Đừng dồn hết quân vào một hàng.'),
    an('serious', 'Nguyệt Ân sẽ thanh tẩy cho mọi người. Tớ sẵn sàng rồi.'),
  ],
  l9: [
    an('shocked', 'Vết nứt này… Kết giới bị phá từ bên trong vực thẳm!'),
    mun('Có thứ gì đó ở dưới ấy đang gọi lũ quái vật. Nó đói ánh sáng.'),
  ],
  l10: [
    an('gentle', 'Từ cây cầu này có thể thấy cả ngôi làng. Đèn vẫn sáng.'),
    mun('Vậy thì giữ cho chúng sáng.'),
    an('happy', 'Ừ. Cùng nhau nhé, Mun!'),
  ],
  l11: [
    mun('Hai Gấu Cú Chúa. Hai hàng khác nhau. Tớ ghét số chẵn.'),
    an('serious', 'Chia đội hình ra, giữ Sao Băng cho lúc chúng nổi điên.'),
  ],
  l12: [
    an('worried', 'Nó… to quá. Đó là Sứa Hư Vô sao?'),
    mun('Nó nuốt ánh sáng, và ánh sáng cũng là thứ duy nhất làm nó đau.', 'serious'),
    an('serious', 'Hỡi mọi linh thú của Sao Khuê. Lần cuối cùng, hãy đáp lời ta!'),
  ],
};

/** Shown once, after the level is first won. */
export const OUTRO: Record<string, DialogueLine[]> = {
  l1: [an('joy', 'Chúng ta làm được rồi! Mun, cậu thấy không?'), mun('Thấy. Giờ thì về ăn sáng thôi.', 'joy')],
  l4: [
    an('gentle', 'Nó ngủ rồi. Trông hiền khô…'),
    mun('Trên lông nó có bụi tím. Dấu vết dẫn về phía đầm lầy.', 'worried'),
  ],
  l8: [
    an('happy', 'Những bức tượng đang cử động lại! Mọi người đều ổn!'),
    mun('Bụi tím chảy từ vực thẳm ra. Chúng ta gần tới nơi rồi.'),
  ],
  l12: [
    an('shocked', 'Nó… tan thành những đốm sáng?'),
    mun('Tất cả ánh sáng nó đã nuốt. Chúng đang bay về nhà.', 'gentle'),
    an('joy', 'Kết giới sáng trở lại rồi! Cảm ơn mọi người, cảm ơn cậu, Mun!'),
    mun('Đại Triệu Hồi Sư Nguyệt An. Nghe cũng được đấy. Về ăn bánh thôi.', 'joy'),
  ],
};
