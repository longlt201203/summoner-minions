import type { MinionId } from '../core/types';
import type { TouchSpot } from '../data/bond';
import { an, bong, mun, type DialogueLine } from './dialogues';

/**
 * Conversations with Nguyệt An. She calls the player "bạn" and herself "mình"; with Mun it is "cậu" and "tớ".
 */
export interface Talk {
  id: string;
  title: string;
  /** Friendship level required. */
  bond: number;
  /** Campaign level that must have been won. */
  after?: string;
  lines: DialogueLine[];
  choices: { text: string; reply: DialogueLine[] }[];
}

export const TALKS: Talk[] = [
  // ── Friendship 1 ──
  {
    id: 'bread', title: 'Bánh nướng buổi sáng', bond: 1,
    lines: [
      an('happy', 'Bạn ngửi thấy không? Lò bánh dưới làng vừa mở cửa đấy!'),
      an('gentle', 'Mình thích nhất lúc bánh mới ra lò, vỏ còn kêu lách tách. Còn bạn, bạn thích bánh gì?'),
    ],
    choices: [
      { text: 'Bánh ngọt, càng nhiều kem càng tốt', reply: [an('joy', 'Biết ngay mà! Lần tới mình để dành cho bạn cái có nhiều kem nhất.'), mun('Cái đó vốn là của tớ.')] },
      { text: 'Bánh mặn giòn rụm', reply: [an('happy', 'Vậy thì phải thử bánh phô mai của bác Lúa. Giòn đến mức cả Thạch Vệ cũng giật mình!')] },
      { text: 'Bánh nào cũng được, miễn ăn cùng bạn', reply: [an('shocked', 'Ơ… bạn nói câu đó dễ thương quá đi mất!'), an('gentle', 'Ừ, ăn cùng nhau thì bánh cháy cũng ngon.')] },
    ],
  },
  {
    id: 'mun', title: 'Mun có khó tính không?', bond: 1,
    lines: [
      an('smile', 'Mun hay cằn nhằn vậy thôi, chứ đêm nào cũng nằm canh cửa sổ cho mình ngủ.'),
      mun('Tớ canh chuột.'),
      an('happy', 'Nhà mình làm gì có chuột! Bạn thấy Mun thế nào?'),
    ],
    choices: [
      { text: 'Mun rất đáng tin', reply: [mun('…Người này được. Giữ lại đi.'), an('joy', 'Mun khen người khác kìa! Mình phải ghi vào nhật ký mới được!')] },
      { text: 'Mun là chú mèo dễ thương nhất', reply: [mun('Tớ không dễ thương. Tớ uy nghiêm.', 'happy'), an('joy', 'Đuôi cậu đang vẫy kìa, Mun!')] },
      { text: 'Mun hơi đáng sợ', reply: [mun('Tốt.'), an('gentle', 'Đừng lo, cho Mun một miếng cá khô là thành bạn cả đời ngay.')] },
    ],
  },
  {
    id: 'hat', title: 'Chiếc mũ quá khổ', bond: 1,
    lines: [
      an('smile', 'Chiếc mũ này của bà ngoại đấy. Hồi mới đội, nó sụp xuống tận mũi mình luôn.'),
      an('gentle', 'Mình đâm vào cửa suốt một tuần. Theo bạn, mình có nên sửa cho nó nhỏ lại không?'),
    ],
    choices: [
      { text: 'Đừng sửa, nó hợp với bạn lắm', reply: [an('joy', 'Thật hả? Vậy mình giữ nguyên! Bên trong còn giấu được hai cái bánh nữa cơ.')] },
      { text: 'Sửa đi cho đỡ đâm vào cửa', reply: [an('worried', 'Ư… bạn nói cũng đúng.'), mun('Sửa cái cửa thì rẻ hơn.'), an('happy', 'Mun thông minh quá!')] },
    ],
  },
  {
    id: 'morning', title: 'Dậy sớm khó thật', bond: 1,
    lines: [
      an('worried', 'Mình đã thử đặt ba câu thần chú báo thức. Mình ngủ xuyên qua cả ba.'),
      mun('Bốn. Câu thứ tư là tớ ngồi lên mặt cậu.'),
      an('gentle', 'Bạn có bí quyết dậy sớm nào không?'),
    ],
    choices: [
      { text: 'Ngủ sớm hơn một chút', reply: [an('serious', 'Ngủ sớm… Nghe đơn giản mà sao khó thế nhỉ.'), an('smile', 'Tối nay mình sẽ thử. Bạn cũng ngủ sớm cùng mình nhé!')] },
      { text: 'Mình cũng không dậy nổi', reply: [an('joy', 'Đồng minh đây rồi! Chúng mình lập hội Ngủ Nướng Sao Khuê đi!'), mun('Thung lũng này tiêu rồi.')] },
      { text: 'Nhờ Hỏa Long hắt hơi bên giường', reply: [an('shocked', 'Rèm cửa nhà mình không chịu nổi thêm lần nào nữa đâu!')] },
    ],
  },
  // ── Campaign milestones ──
  {
    id: 'owlbear', title: 'Gấu Cú ngủ có ngáy không?', bond: 1, after: 'l4',
    lines: [
      an('gentle', 'Hôm qua mình mang mật ong đến hang Gấu Cú. Nó ngủ ngon lắm, còn ngáy theo nhịp nữa.'),
      an('worried', 'Lúc chiến đấu mình đã rất sợ. Bạn có bao giờ phải làm việc gì dù đang sợ không?'),
    ],
    choices: [
      { text: 'Có, và mình thấy tự hào sau đó', reply: [an('happy', 'Đúng vậy! Bà bảo can đảm là khi chân run mà vẫn bước tiếp.')] },
      { text: 'Mình thường nhờ bạn bè giúp', reply: [an('joy', 'Mình cũng thế! Mình có Mun, có linh thú, và có bạn nữa.')] },
      { text: 'Mình vẫn đang tập', reply: [an('gentle', 'Vậy tụi mình tập cùng nhau. Mỗi ngày một bước nhỏ thôi cũng được.')] },
    ],
  },
  {
    id: 'statue', title: 'Bức tượng biết cảm ơn', bond: 1, after: 'l8',
    lines: [
      an('smile', 'Có một chú sóc từng bị Tử Xà Vương hóa đá. Sáng nay nó để trước cửa nhà mình một hạt dẻ.'),
      an('gentle', 'Mình không nỡ ăn. Nên làm gì với nó đây?'),
    ],
    choices: [
      { text: 'Trồng xuống vườn', reply: [an('joy', 'Ý hay quá! Vài năm nữa cả nhà sóc sẽ có chỗ ở luôn!')] },
      { text: 'Giữ làm bùa may mắn', reply: [an('happy', 'Mình sẽ xâu dây đeo vào cây trượng. Mỗi lần nhìn là nhớ vì sao mình chiến đấu.')] },
      { text: 'Tặng lại một cái bánh', reply: [an('gentle', 'Bánh hạt dẻ cho sóc! Bạn tốt bụng thật đấy.'), mun('Sóc béo thì chạy chậm. Tớ tán thành.')] },
    ],
  },
  {
    id: 'after', title: 'Sau khi mọi chuyện kết thúc', bond: 1, after: 'l12',
    lines: [
      an('gentle', 'Kết giới sáng lại rồi. Tự nhiên mình không biết phải làm gì với một ngày rảnh rỗi.'),
      an('smile', 'Nếu là bạn, bạn sẽ làm gì đầu tiên?'),
    ],
    choices: [
      { text: 'Ngủ một giấc thật dài', reply: [an('joy', 'Hội Ngủ Nướng muôn năm!'), mun('Tớ giữ chỗ gần cửa sổ.')] },
      { text: 'Mở tiệc cho cả làng', reply: [an('happy', 'Có đèn lồng, có bánh, có Phượng Hoàng thắp nến! Bạn ngồi cạnh mình nhé.')] },
      { text: 'Đi xem phía bên kia vực thẳm', reply: [an('alert', 'Bên kia vực thẳm…'), an('smile', 'Bạn biết không, mình cũng đang nghĩ y như vậy.')] },
    ],
  },
  {
    id: 'breadguest', title: 'Vị khách trong rổ bánh', bond: 1, after: 'l13',
    lines: [
      bong('Chào bạn của chị An! Bống để dành cho bạn nửa cái bánh nè.', 'happy'),
      an('joy', 'Bạn thấy chưa? Hôm qua nó còn định trả lại cả vỏ bánh cho bác Lúa cơ!'),
      an('worried', 'Nhưng có người trong làng vẫn còn sợ Bống. Mình nên làm gì nhỉ?'),
    ],
    choices: [
      { text: 'Để Bống tự đến chào từng nhà', reply: [bong('Bống sẽ gõ cửa thật nhẹ. Bằng tua mềm nhất luôn.'), an('gentle', 'Còn mình sẽ đứng ngay phía sau em ấy.')] },
      { text: 'Mở một bữa trà cho mọi người', reply: [an('happy', 'Trà hoa cúc và bánh nóng! Khó ai giận nổi khi miệng đang đầy bánh.')] },
      { text: 'Cho mọi người thêm thời gian', reply: [an('gentle', 'Ừ. Hồi đầu mình cũng sợ mà. Tụi mình cứ kiên nhẫn thôi.')] },
    ],
  },
  {
    id: 'hound', title: 'Bữa tối có thêm một chỗ', bond: 1, after: 'l16',
    lines: [
      an('smile', 'Khuyển Vương nằm vừa khít trước lò sưởi nhà mình. Nói đúng hơn, nó chính là lò sưởi.'),
      mun('Nó chiếm chỗ của tớ. Ấm thật, nhưng vẫn là chiếm chỗ.'),
      an('happy', 'Mình muốn đặt cho nó một cái tên ở nhà. Bạn chọn giúp mình nhé?'),
    ],
    choices: [
      { text: 'Than', reply: [an('joy', 'Than! Ngắn gọn, ấm áp. Nó vẫy đuôi kìa, coi chừng tấm thảm!')] },
      { text: 'Bữa Tối', reply: [an('gentle', 'Để nhớ dòng chữ trên vòng cổ… Mình thích lắm.'), mun('Gọi "Bữa Tối ơi" thì tớ cũng chạy ra mất.')] },
      { text: 'Mun Lớn', reply: [mun('Không.', 'joy'), an('joy', 'Ha ha! Mặt cậu ấy kìa!')] },
    ],
  },
  {
    id: 'mirror', title: 'Người trong gương hồ', bond: 1, after: 'l19',
    lines: [
      an('serious', 'Mình cứ nghĩ mãi về người trong gương hồ. Mun thì cứ nhắc đến là lại đi rửa mặt.'),
      an('worried', 'Mình nên hỏi cho ra, hay chờ cậu ấy tự kể?'),
    ],
    choices: [
      { text: 'Chờ Mun sẵn sàng', reply: [mun('…Cảm ơn.', 'gentle'), an('gentle', 'Mình có nghe thấy gì đâu nha, Mun.')] },
      { text: 'Hỏi thẳng luôn', reply: [an('alert', 'Mun! Ngài ấy là người thế nào?'), mun('Hay cười. Vụng về. Tốt quá mức cần thiết. Tớ có gu cả đấy.', 'gentle')] },
      { text: 'Dụ bằng cá khô', reply: [mun('Tớ không bán bí mật lấy cá. …Mấy con?', 'joy'), an('joy', 'Hóa ra dễ thế!')] },
    ],
  },
  {
    id: 'shadow', title: 'Làm bạn với bóng tối', bond: 1, after: 'l22',
    lines: [
      an('gentle', 'Tối qua mình thử tắt hết đèn để ngồi với Ảnh Long một lúc.'),
      an('smile', 'Hóa ra trong bóng tối, mình nghe được nhiều thứ hơn. Tiếng dế này, tiếng Mun ngáy này.'),
      mun('Tớ không ngáy.'),
    ],
    choices: [
      { text: 'Mình cũng thích những lúc yên tĩnh', reply: [an('gentle', 'Vậy hôm nào bạn qua, tụi mình cùng ngồi im lặng nhé. Kiểu im lặng dễ chịu ấy.')] },
      { text: 'Mình vẫn hơi sợ tối', reply: [an('happy', 'Để mình nhờ một bé Đốm Linh theo bạn về. Bé này sáng vừa đủ thôi, không chói đâu.')] },
    ],
  },
  {
    id: 'lullaby', title: 'Bài hát ru của biển', bond: 1, after: 'l24',
    lines: [
      an('gentle', 'Vậy ra bài hát ru của bà là do biển dạy cho thung lũng. Đi một vòng xa như thế rồi mới tới mình.'),
      bong('Mẹ Bống bảo chị hát hơi lệch, nhưng mà ấm.', 'joy'),
      an('smile', 'Bạn có muốn gửi bài hát này đi tiếp không? Bạn sẽ hát cho ai nghe?'),
    ],
    choices: [
      { text: 'Cho gia đình mình', reply: [an('gentle', 'Chắc họ sẽ thích lắm. Hát lệch cũng không sao đâu, có kinh nghiệm cả rồi.')] },
      { text: 'Cho một người đang đi lạc', reply: [an('shocked', '…'), an('gentle', 'Vậy là lại có thêm một con đường ánh sáng nữa rồi. Cảm ơn bạn.')] },
      { text: 'Cho bốn mươi ba con vịt', reply: [an('joy', 'Chúng sẽ hát theo mất!'), mun('Tớ dọn sang nhà Bống đây.', 'joy')] },
    ],
  },
  // ── Friendship 2 ──
  {
    id: 'lost', title: 'Lần đi lạc hồi bé', bond: 2,
    lines: [
      an('smile', 'Năm sáu tuổi, mình đi hái nấm rồi lạc trong rừng đến tận khuya.'),
      an('gentle', 'Mình vừa khóc vừa hát cho đỡ sợ. Thế rồi những đốm sáng bay ra, xếp thành một con đường về nhà.'),
      an('happy', 'Bạn đoán xem mình đã hát bài gì?'),
    ],
    choices: [
      { text: 'Một bài hát ru của bà', reply: [an('shocked', 'Sao bạn biết?'), an('gentle', 'Đốm Linh vẫn thích bài đó. Mình ngân nga là chúng bay lại ngay.')] },
      { text: 'Bài hát về bánh nướng', reply: [an('joy', 'Ha ha! Đoạn hai đúng là có nhắc đến bánh nướng thật!')] },
    ],
  },
  {
    id: 'fail', title: 'Lần triệu hồi thất bại', bond: 2,
    lines: [
      an('worried', 'Bạn hứa không cười nhé? Lần đầu tiên mở sách triệu hồi, mình gọi nhầm…'),
      an('shocked', '…bốn mươi hai con vịt.'),
      mun('Bốn mươi ba. Một con vẫn sống dưới gầm giường.'),
    ],
    choices: [
      { text: 'Mình không cười đâu… phì', reply: [an('joy', 'Bạn cười rồi kìa! Thôi, mình cũng cười suốt một tuần mà.')] },
      { text: 'Vịt chiến đấu có giỏi không?', reply: [an('serious', 'Chúng đuổi được Gộc chạy ba vòng quanh làng.'), an('happy', 'Nghiêm túc đấy! Mình đang cân nhắc cho chúng vào đội hình.')] },
      { text: 'Lần đầu ai cũng vụng về mà', reply: [an('gentle', 'Cảm ơn bạn. Hồi đó mình tưởng mình không bao giờ thành triệu hồi sư được.')] },
    ],
  },
  {
    id: 'rain', title: 'Những ngày mưa', bond: 2,
    lines: [
      an('gentle', 'Trời mưa, mình hay ngồi bên cửa sổ đọc sách, còn Mun thì cuộn tròn trong mũ.'),
      an('smile', 'Bạn thích trời mưa hay trời nắng?'),
    ],
    choices: [
      { text: 'Trời mưa, nghe dễ ngủ', reply: [an('gentle', 'Ừ, tiếng mưa trên mái ngói nghe như ai đang kể chuyện vậy.')] },
      { text: 'Trời nắng, để đi chơi', reply: [an('happy', 'Vậy hôm nào nắng, mình dẫn bạn lên Đồi Gió Hú thả diều nhé!')] },
      { text: 'Mưa xong có cầu vồng', reply: [an('joy', 'Bạn chọn được cả hai luôn! Kỳ Lân Nguyệt cũng thích cầu vồng lắm.')] },
    ],
  },
  // ── Friendship 3 ──
  {
    id: 'grandma', title: 'Chuyện về bà', bond: 3,
    lines: [
      an('gentle', 'Bà có mùi trà hoa cúc và mùi sách cũ. Bà không bao giờ mắng mình, chỉ hỏi: con học được gì rồi?'),
      an('worried', 'Có những hôm mình nhớ bà lắm. Bạn làm gì khi nhớ ai đó?'),
    ],
    choices: [
      { text: 'Kể chuyện về người đó', reply: [an('gentle', 'Như mình đang làm bây giờ nhỉ. Đúng là nhẹ lòng hơn thật. Cảm ơn bạn đã nghe.')] },
      { text: 'Làm món người đó thích', reply: [an('happy', 'Trà hoa cúc! Để mình đi pha. Cốc của bạn có thêm mật ong nhé.')] },
      { text: 'Ngồi yên một lát', reply: [an('gentle', '…'), mun('Tớ ngồi cùng.', 'gentle'), an('smile', 'Cảm ơn hai người nhiều.')] },
    ],
  },
  {
    id: 'favorite', title: 'Linh thú bạn thích nhất', bond: 3,
    lines: [
      an('alert', 'Suỵt, nói nhỏ thôi. Các linh thú đang nghe lén đấy.'),
      an('smile', 'Bạn thích kiểu linh thú nào nhất?'),
    ],
    choices: [
      { text: 'To lớn và vững chãi', reply: [an('happy', 'Thạch Vệ vừa đỏ mặt. Rêu trên má ông ấy nở hoa luôn rồi kìa!')] },
      { text: 'Mềm mại và nhiều lông', reply: [an('joy', 'Bạch Hồ đang vẫy cả chín cái đuôi! Bạn phải chịu trách nhiệm chải lông đấy.')] },
      { text: 'Rồng! Tất nhiên là rồng!', reply: [an('shocked', 'Hỏa Long vui quá nên hắt hơi rồi! Cẩn thận tóc bạn!')] },
    ],
  },
  {
    id: 'wish', title: 'Điều ước dưới sao băng', bond: 3,
    lines: [
      an('smile', 'Ở đây ai cũng ước khi thấy sao băng. Mình thì hơi ngại, vì sao băng là do mình gọi xuống.'),
      an('happy', 'Nhưng mình vẫn ước đấy! Bạn thì sao, bạn ước điều gì?'),
    ],
    choices: [
      { text: 'Mọi người đều khỏe mạnh', reply: [an('gentle', 'Đó cũng là điều ước của mình. Hai người cùng ước thì chắc linh nghiệm gấp đôi.')] },
      { text: 'Được phiêu lưu thật nhiều', reply: [an('happy', 'Vậy nắm chặt sách triệu hồi nhé, chuyến kế tiếp sắp bắt đầu rồi!')] },
      { text: 'Bí mật, nói ra mất thiêng', reply: [an('shocked', 'Á! Mình lỡ nói của mình cho Mun nghe mất rồi!'), mun('Tớ quên rồi. Coi như vẫn thiêng.')] },
    ],
  },
  // ── Friendship 4 ──
  {
    id: 'doubt', title: 'Mình có đủ giỏi không?', bond: 4,
    lines: [
      an('worried', 'Mọi người gọi mình là người giữ kết giới. Nhưng có đêm mình nằm nghĩ, lỡ mình làm hỏng thì sao?'),
      an('gentle', 'Mình chỉ dám nói với bạn thôi.'),
    ],
    choices: [
      { text: 'Bạn không phải làm một mình', reply: [an('shocked', '…'), an('joy', 'Ừ. Có bạn ở đây rồi. Mình không sợ nữa!')] },
      { text: 'Hỏng thì mình cùng sửa', reply: [an('happy', 'Như cái rèm cửa ấy nhỉ! Thay bốn lần rồi mà nhà vẫn đứng vững.')] },
      { text: 'Lo lắng nghĩa là bạn rất quan tâm', reply: [an('gentle', 'Mình chưa từng nghĩ theo cách đó. Cảm ơn bạn, thật lòng đấy.')] },
    ],
  },
  {
    id: 'munsecret', title: 'Bí mật của Mun', bond: 4,
    lines: [
      an('alert', 'Mình tìm thấy một bức tranh cũ của Đại Triệu Hồi Sư đời đầu. Trên vai ngài ấy có một con mèo đen.'),
      mun('Trên đời có nhiều mèo đen lắm.'),
      an('serious', 'Con mèo đó cũng cau có y như cậu, Mun ạ.'),
    ],
    choices: [
      { text: 'Mun ơi, bạn bao nhiêu tuổi rồi?', reply: [mun('Hỏi tuổi mèo là bất lịch sự.'), an('joy', 'Không chối kìa! Mun không chối kìa!')] },
      { text: 'Chắc chỉ là trùng hợp thôi', reply: [mun('Cảm ơn. Cuối cùng cũng có người biết điều.', 'happy'), an('smile', 'Hai người có gì giấu mình đúng không?')] },
    ],
  },
  // ── Friendship 5 ──
  {
    id: 'promise', title: 'Lời hứa Sao Khuê', bond: 5,
    lines: [
      an('gentle', 'Ở thung lũng này, bạn thân sẽ cùng đặt tên cho một ngôi sao. Mình đã chọn sẵn một ngôi, ngay trên tháp chuông.'),
      an('happy', 'Bạn đặt tên cho nó nhé?'),
    ],
    choices: [
      { text: 'Sao Bánh Nướng', reply: [an('joy', 'Hoàn hảo! Từ nay cứ đói bụng là mình lại nhìn lên trời!'), mun('Các nhà chiêm tinh sẽ khóc mất.', 'joy')] },
      { text: 'Sao Đồng Hành', reply: [an('gentle', 'Sao Đồng Hành… Dù bạn ở đâu, ngẩng lên là thấy mình và Mun ở đây.'), mun('Tớ cũng được tính à? …Ừm. Tên hay.', 'gentle')] },
      { text: 'Sao Mun Cau Có', reply: [mun('Phản đối.'), an('joy', 'Hai phiếu thuận, một phiếu chống! Quyết định vậy nhé!')] },
    ],
  },
];

type DayPart = 'morning' | 'day' | 'evening' | 'night';
export const GREETINGS: Record<DayPart, DialogueLine[]> = {
  morning: [
    an('joy', 'Chào buổi sáng! Bạn ăn sáng chưa? Mình còn một nửa cái bánh này.'),
    an('gentle', 'Oáp… Chào bạn. Mình dậy rồi, thật đấy, chỉ có mắt là chưa thôi.'),
  ],
  day: [
    an('happy', 'A, bạn đến rồi! Mình đang chờ đấy!'),
    an('smile', 'Hôm nay trời đẹp ghê. Ngồi xuống đây với mình một lát đi.'),
  ],
  evening: [
    an('gentle', 'Hoàng hôn đẹp quá. Bạn đến vừa kịp lúc đấy.'),
    an('smile', 'Một ngày của bạn thế nào? Kể mình nghe với.'),
  ],
  night: [
    an('gentle', 'Khuya rồi mà bạn vẫn ghé à? Nhớ nghỉ ngơi nữa nhé.'),
    an('smile', 'Suỵt, Mun vừa ngủ. Tụi mình nói khẽ thôi nha.'),
  ],
};
export const FIRST_MEETING = an('happy', 'Ơ, bạn muốn trò chuyện với mình à? Vui quá! Mình là Nguyệt An, còn đây là Mun.');
export const LONG_AWAY = an('joy', 'Bạn về rồi! Lâu quá không gặp, mình với Mun cứ nhắc bạn mãi!');

/** Small talk while nobody is choosing a topic. `minion` lines wait until that creature has joined. */
export const IDLE_LINES: { line: DialogueLine; minion?: MinionId }[] = [
  { line: an('gentle', '♪ Hừm hừm hừm… ♪') },
  { line: an('smile', 'Ngôi sao trên mũ mình kêu leng keng khi trời sắp có gió đấy.') },
  { line: mun('Tớ không ngủ. Tớ đang nhắm mắt suy nghĩ.', 'gentle') },
  { line: an('alert', 'Khoan… Hình như mình quên bánh trong lò!') },
  { line: mun('Nhìn gì? Chưa thấy mèo đẹp bao giờ à?') },
  { line: an('happy', 'Bạn nhớ uống nước nhé! Triệu hồi sư giỏi là phải khỏe đã.') },
  { line: an('smile', 'Gộc vừa chào mình bằng chùy. Mình né kịp, may quá.') , minion: 'goblin' },
  { line: an('happy', 'Bạch Hồ rụng lông nhiều đến mức mình đan được một chiếc khăn rồi!'), minion: 'kitsune' },
  { line: an('gentle', 'Trên vai Thạch Vệ vừa có thêm ba quả trứng chim. Ông ấy không dám nhúc nhích luôn.'), minion: 'golem' },
  { line: an('worried', 'Hỏa Long sắp hắt hơi… Tạm biệt nhé, rèm cửa thứ năm.'), minion: 'ember' },
  { line: an('smile', 'Kỳ Lân Nguyệt đi qua vườn là hoa nở hết. Khỏi cần tưới luôn!'), minion: 'unicorn' },
  { line: an('joy', 'Phượng Hoàng vừa quên mất là đang giận Mun. Hòa bình rồi!'), minion: 'phoenix' },
  { line: mun('Ảnh Long đang ở nhà. Đừng hỏi sao tớ biết.'), minion: 'umbra' },
];

export const TOUCH_LINES: Record<TouchSpot, DialogueLine[]> = {
  hat: [
    an('happy', 'Hi hi, mũ xịn đúng không? Nó che được cả nắng lẫn mưa đấy!'),
    an('shocked', 'Ấy, cẩn thận! Trong mũ còn cái bánh mình để dành!'),
    an('gentle', 'Leng keng… Bà bảo tiếng chuông này xua được ác mộng.'),
  ],
  cat: [
    mun('Gừ gừ… Khoan. Tớ có gừ gừ đâu.', 'joy'),
    mun('Sau tai. Lệch sang trái một chút. Đúng chỗ đó.', 'gentle'),
    mun('Mười giây nữa thôi đấy. …Thôi, hai mươi cũng được.', 'happy'),
  ],
  staff: [
    an('happy', 'Lấp lánh chưa! Cây trượng này nhận ra bạn rồi đấy.'),
    an('alert', 'Đừng lắc mạnh nhé! Lần trước mình lắc, có một ngôi sao rơi trúng chuồng gà.'),
    an('smile', 'Ngôi sao ở giữa sẽ ấm lên khi có bạn bè ở gần. Bạn sờ thử xem!'),
  ],
  hand: [
    an('joy', 'Đập tay nào! Yeah!'),
    an('happy', 'Chào bạn, chào bạn! Hôm nay cũng cố lên nhé!'),
    an('gentle', 'Ngoéo tay hứa nhé: mai bạn lại đến chơi.'),
  ],
};
export const TOUCH_LABEL: Record<TouchSpot, string> = {
  hat: 'Chạm vào mũ', cat: 'Gãi tai Mun', staff: 'Chạm vào cây trượng', hand: 'Đập tay',
};
/** Said when the player keeps poking. */
export const TOO_MANY_TOUCHES: DialogueLine[] = [
  an('joy', 'Ha ha ha, bạn nghịch quá đi! Cho mình thở chút nào!'),
  mun('Người này còn nghịch hơn cả tớ hồi nhỏ.', 'happy'),
];

/** Appended when a friendship level is reached. */
export const LEVEL_UP_LINES: Record<number, DialogueLine[]> = {
  2: [an('happy', 'Này, mình có ít tinh thạch nhặt được bên suối. Tặng bạn đấy!')],
  3: [an('joy', 'Mình vui vì có bạn ở đây. Cầm lấy nhé, mình để dành riêng cho bạn mà!')],
  4: [mun('Tớ đồng ý cho cậu ngồi cạnh cửa sổ. Vinh dự lớn đấy.', 'gentle'), an('joy', 'Còn đây là quà của mình!')],
  5: [an('gentle', 'Bạn thân nhất của mình ơi, cảm ơn bạn vì đã luôn ghé thăm.'), an('joy', 'Quà này to nhất từ trước đến giờ luôn!')],
};
