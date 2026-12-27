export type Expression = 'smile' | 'happy' | 'serious' | 'alert' | 'worried' | 'shocked' | 'gentle' | 'joy';

export type Speaker = 'hero' | 'cat' | 'bong';

export interface DialogueLine {
  speaker: Speaker;
  /** The witch's expression, whoever is speaking. */
  face: Expression;
  text: string;
}

export const an = (face: Expression, text: string): DialogueLine => ({ speaker: 'hero', face, text });
export const mun = (text: string, face: Expression = 'smile'): DialogueLine => ({ speaker: 'cat', face, text });

export const bong = (text: string, face: Expression = 'gentle'): DialogueLine => ({ speaker: 'bong', face, text });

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
    an('alert', 'Khoan, mấy Nhầy Con kia đang phát sáng đỏ! Chúng nhiễm lửa rồi!'),
    mun('Vậy thì cứ đánh theo luật cũ: Băng khắc Hỏa, Hỏa khắc Mộc, Mộc khắc Lôi, Lôi khắc Băng.', 'serious'),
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
  l13: [
    an('happy', 'Một buổi sáng không có quái vật! Tớ sẽ ăn hết rổ bánh này, và không ai…'),
    bong('Chào chị. Bánh ấm ghê.', 'shocked'),
    an('shocked', 'Mun! Trong rổ bánh có một con sứa! Một con sứa bé xíu biết nói!'),
    mun('Nó có mùi của Sứa Hư Vô. Nhưng chỉ còn lại phần… không đói.', 'alert'),
    bong('Bống nhớ là mình từng to lắm. Bống nuốt đèn của mọi người. Bống xin lỗi.', 'worried'),
    an('gentle', 'Bống à? Tên dễ thương quá. Vì sao hồi đó em lại đói đến thế?'),
    bong('Vì sáu ngọn Đèn Sao tắt mất rồi. Ở dưới kia tối lắm. Lửa, băng, sấm… chảy ra ngoài hết, dính vào bạn bè của chị đó.'),
    mun('Sáu ngọn Đèn Sao. Lâu lắm rồi tớ mới nghe lại cái tên ấy.', 'serious'),
    an('alert', '"Nghe lại"? Mà thôi, trên sườn núi có khói kìa! Đi nào, vừa đi vừa ăn!'),
  ],
  l14: [
    an('worried', 'Rừng gai này vừa cháy vừa mọc lại. Mộc Long sẽ buồn lắm.'),
    bong('Đèn Mộc ở trong đó. Nó khóc, nên cây cứ mọc mãi không ngừng được.'),
    mun('Con nào nhiễm Mộc sẽ tự lành vết thương. Đánh dồn dập vào, và nhớ dùng lửa.', 'serious'),
  ],
  l15: [
    bong('Ơ, họ hàng của Bống! Mấy anh ấy đang… dựng nhà cho cả bầy?', 'alert'),
    mun('Dựng khiên thì đúng hơn. Khiên màu gì thì dùng nguyên tố khắc màu đó mà phá.', 'serious'),
    an('serious', 'Khiên vỡ là chúng choáng. Đó sẽ là lúc của tụi mình!'),
  ],
  l16: [
    an('worried', 'Con chó lửa này to bằng cả lò bánh. Nó nằm ôm ngọn đèn mà ngủ.'),
    mun('Khuyển Vương. Lạc chủ đã lâu. Nó tưởng ánh đèn kia là cửa sổ nhà mình.', 'gentle'),
    an('gentle', 'Vậy tụi mình không giành đèn của nó. Tụi mình đánh thức nó, rồi chỉ cho nó đường về.'),
    mun('Đánh thức nhẹ thôi. Nó mang khiên lửa đấy.'),
  ],
  l17: [
    an('smile', 'Hồ Băng Ngân! Hồi nhỏ bà từng dắt tớ ra đây trượt băng.'),
    mun('Cậu trượt được đúng ba bước.'),
    an('worried', 'Bốn chứ! …Mà lớp băng kia đang bò về phía mình hả Mun?'),
    mun('Quái vật nhiễm Băng có khiên từ đầu. Lôi Long sẽ thích chỗ này.', 'serious'),
  ],
  l18: [
    an('shocked', 'Tóc tớ dựng hết cả lên rồi!'),
    bong('Đèn Lôi đang giật mình. Ai đứng gần cũng chạy nhanh như sấm.', 'worried'),
    mun('Chúng nhanh nhưng không dày. Gốc rễ của Mộc giữ được sấm sét.', 'serious'),
  ],
  l19: [
    an('gentle', 'Mặt hồ trong như gương. Tớ thấy tớ, thấy Bống, thấy… Mun?'),
    an('shocked', 'Mun ơi, trong gương cậu đang ngồi trên vai một người khác!'),
    mun('Nước động thôi. Tập trung vào, chúng tới rồi.', 'serious'),
  ],
  l20: [
    mun('Điểu Sư Vương. Ngày trước, mỗi sớm nó bay một vòng quanh thung lũng rồi mới chịu ăn sáng.', 'gentle'),
    an('worried', 'Nó bay cao quá, không ai chặn nổi đâu.'),
    mun('Vậy thì phải bắn rơi giấc mơ xấu của nó. Mang theo thật nhiều đòn tầm xa vào.', 'serious'),
    bong('Mộc khắc Lôi! Bống học thuộc rồi nè!', 'joy'),
  ],
  l21: [
    an('smile', 'Đài Sao Khuê… Bậc thang này dẫn thẳng lên trời kìa.'),
    bong('Ánh sáng ở đây cứng lắm. Bống chạm vào là u đầu.', 'worried'),
    mun('Thứ nhiễm Quang sẽ có giáp dày. Chỉ Ám mới xuyên qua được. Gọi hàng xóm của tớ đi.'),
  ],
  l22: [
    an('alert', 'Mun ơi, cái bóng của tớ đâu rồi?'),
    mun('Đèn Ám tắt thì bóng cũng lạc đường. Chúng nhập vào lũ quái vật cả rồi.', 'serious'),
    bong('Bống sinh ra trong bóng tối. Bống không sợ. Chị nắm tua của Bống nha.'),
    an('gentle', 'Ừ. Có Bống dẫn đường, chị cũng không sợ nữa.'),
  ],
  l23: [
    an('shocked', 'Cánh cổng sáu màu! Và… hai thủ lĩnh cùng lúc?'),
    mun('Chỉ là bóng của Khuyển Vương và Điểu Sư Vương, do cổng nhớ lại mà thành. Bạn thật của chúng ta đang ở nhà.', 'serious'),
    bong('Bên kia cổng có người đang hát. Bống biết bài này… mà Bống không nhớ ra.', 'worried'),
    an('serious', 'Vậy tụi mình qua đó hỏi cho rõ.'),
  ],
  l24: [
    bong('…Mẹ?', 'shocked'),
    an('shocked', 'Sứa Mẫu Lục Sắc… là mẹ của Bống?'),
    mun('Bà ấy lấy hết lửa của sáu ngọn đèn để soi đường tìm con. Càng gom nhiều ánh sáng, bà ấy càng không nhìn thấy gì.', 'worried'),
    an('serious', 'Tụi mình sẽ gỡ từng màu một, cho đến khi bà ấy nghe thấy tiếng Bống.'),
    mun('Bà ấy đổi hệ liên tục. Nhìn màu khiên mà đánh.', 'serious'),
    bong('Mẹ ơi, chờ con một chút. Con dẫn bạn tới nè.'),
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
  l14: [
    an('happy', 'Đèn Mộc sáng rồi! Nhìn kìa, gai đang nở hoa hồng!'),
    mun('Đừng khen. Mộc Long nghe thấy sẽ dọa đuổi cậu đấy.'),
    bong('Một ngọn rồi. Còn năm ngọn nữa.', 'happy'),
  ],
  l16: [
    an('gentle', 'Ngoan nào… Trên vòng cổ của nó có khắc chữ, mờ lắm: "Về nhà trước bữa tối nhé."'),
    mun('Chủ của nó là người gác Đèn Hỏa ngày xưa. Nó đã chờ hết bữa tối này đến bữa tối khác.', 'gentle'),
    an('joy', 'Vậy từ nay nó ăn tối ở nhà tụi mình! Bác Lúa sẽ phải nướng bánh to hơn rồi.'),
    mun('Một con chó. Trong nhà tớ. Tuyệt.', 'joy'),
  ],
  l19: [
    an('happy', 'Đèn Băng sáng lại rồi, băng tan thành sao trên mặt nước!'),
    an('gentle', 'Này Mun. Người trong gương ấy… có cái mũ giống hệt mũ của tớ.'),
    mun('…Ngài ấy cũng hay ngủ nướng.', 'gentle'),
    an('shocked', 'Mun!'),
    mun('Tớ có nói gì đâu.'),
  ],
  l20: [
    an('joy', 'Nó tỉnh rồi! Nó vừa cúi đầu chào tụi mình!'),
    mun('Nó chào kết giới đấy. Lời thề cũ, nó nhớ ra rồi.', 'gentle'),
    bong('Đèn Lôi hết giật mình rồi. Bốn ngọn!', 'happy'),
  ],
  l22: [
    an('happy', 'Bóng của tớ về rồi! Ơ, sao nó đội mũ lệch thế kia?'),
    mun('Giống chủ.'),
    bong('Đèn Ám không xấu đâu. Có bóng thì mọi người mới ngủ được chứ.', 'smile'),
    an('gentle', 'Đúng vậy. Chị từng sợ bóng tối, mà quên mất nó cũng ru mình ngủ mỗi đêm.'),
  ],
  l23: [
    an('happy', 'Đèn Quang đây rồi! Đủ sáu ngọn… Khoan, sao cả sáu đều bay qua cổng?'),
    mun('Có ai đó đang gọi chúng. Hát, đúng hơn.', 'alert'),
    bong('Bài hát này… là để tìm người đi lạc.', 'worried'),
  ],
  l24: [
    bong('Mẹ ơi! Con ở đây! Con bé xíu lại rồi nên mẹ không thấy thôi!', 'worried'),
    an('gentle', 'Bà ấy dừng lại rồi. Sáu màu đang tan ra, dịu như nước ấm.'),
    bong('Mẹ hát bài cũ kìa. Chị ơi, hát cùng đi! Chị biết bài này mà!', 'joy'),
    an('shocked', 'Đây là… bài hát ru của bà! Bài chị đã hát hồi đi lạc trong rừng!'),
    mun('Đại Triệu Hồi Sư đời đầu học bài đó từ biển, rồi dạy cho thung lũng. Tớ có mặt ở đó… À không. Tớ đọc trong sách.', 'gentle'),
    an('joy', 'Sáu ngọn Đèn Sao về chỗ cũ hết rồi. Bên kia vực thẳm cũng sáng đèn, giống hệt làng mình!'),
    bong('Bống sẽ ở với mẹ. Nhưng sáng nào Bống cũng qua ăn bánh. Được không chị?', 'happy'),
    an('joy', 'Ngày nào cũng được! Chị để dành cho em cái mới ra lò nhất!'),
    mun('Thế là nhà có thêm một con chó, một con sứa và bốn mươi ba con vịt. …Về thôi, mọi người.', 'joy'),
  ],
};
