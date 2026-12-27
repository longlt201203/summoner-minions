import type { EnemyId, MinionId } from '../core/types';
import type { Speaker } from './dialogues';

export type CharacterId = Speaker;

export interface CharacterLore {
  /** Level that must be won before the character is known. */
  after?: string;
  title: string;
  facts: [label: string, value: string][];
  /** `bond` is the friendship level that reveals the chapter. */
  chapters: { bond: number; title: string; text: string }[];
}

export const CHARACTER_LORE: Record<CharacterId, CharacterLore> = {
  hero: {
    title: 'Triệu hồi sư của Thung Lũng Sao Khuê',
    facts: [
      ['Thích', 'Bánh mới ra lò, ngày mưa, ngủ nướng'],
      ['Sợ', 'Làm mọi người thất vọng'],
      ['Báu vật', 'Chiếc mũ và quyển sách của bà'],
    ],
    chapters: [
      { bond: 1, title: 'Cô bé dưới chân tháp chuông', text: 'Nguyệt An lớn lên cùng bà ngoại trong ngôi nhà nhỏ dưới tháp chuông. Cô sinh vào đêm trăng tròn yên tĩnh nhất năm, nên bà đặt tên cô là Nguyệt An: ánh trăng bình yên. Cả làng quen gọi cô là "con bé hay cười có cái mũ to".' },
      { bond: 2, title: 'Con đường ánh sáng', text: 'Năm sáu tuổi, cô lạc trong rừng đêm. Cô hát để khỏi khóc, và những Đốm Linh bay ra soi đường về. Bà không hề ngạc nhiên. Bà chỉ mỉm cười và cất quyển sách triệu hồi xuống ngăn kệ thấp hơn, vừa tầm tay một đứa trẻ.' },
      { bond: 3, title: 'Mùa đông bà đi xa', text: 'Bà ra đi vào một mùa đông, để lại chiếc mũ, quyển sách và một chú mèo đen hay cằn nhằn. Suốt nhiều tháng Nguyệt An không dám mở sách, chỉ dùng nó kê chân bàn. Cô sợ rằng nếu thử mà không làm được, cô sẽ mất bà thêm lần nữa.' },
      { bond: 5, title: 'Trang cuối quyển sách', text: 'Trang cuối quyển sách có một dòng chữ của bà: "Linh thú không nghe theo mệnh lệnh. Chúng đáp lời người mà chúng muốn bảo vệ." Từ ngày hiểu ra điều đó, Nguyệt An không còn đọc thần chú nữa. Cô chỉ gọi tên từng người bạn của mình.' },
    ],
  },
  cat: {
    title: 'Mèo đen biết nói, cố vấn bất đắc dĩ',
    facts: [
      ['Thích', 'Cá khô, bậu cửa sổ, được gãi sau tai'],
      ['Ghét', 'Số chẵn, nước, bị gọi là dễ thương'],
      ['Tuổi', 'Từ chối trả lời'],
    ],
    chapters: [
      { bond: 1, title: 'Kẻ canh cửa sổ', text: 'Mun ngồi trên vai Nguyệt An vào ban ngày và trên bậu cửa sổ vào ban đêm. Nó bảo là để canh chuột. Nhà không có chuột, và ai cũng biết điều đó, trừ Mun.' },
      { bond: 2, title: 'Đôi mắt nhìn trong tối', text: 'Mun thấy được những thứ người khác không thấy: vết rạn trên kết giới, Ảnh Long nấp trong bóng tháp chuông, và cả lúc Nguyệt An giả vờ vui. Những hôm như thế, nó cằn nhằn ít hơn và nằm gần hơn một chút.' },
      { bond: 4, title: 'Con mèo trong tranh cũ', text: 'Trong bức họa Đại Triệu Hồi Sư đời đầu có một con mèo đen ngồi trên vai ngài, mặt cau có. Mun đã đi cùng nhiều đời triệu hồi sư. Nó nhớ tên tất cả, và chưa bao giờ kể rằng mình nhớ.' },
      { bond: 5, title: 'Lời hứa với bà', text: 'Đêm cuối cùng, bà nhờ Mun: "Trông con bé giúp ta." Mun đáp rằng nó chỉ là mèo, không phải bảo mẫu. Rồi nó nhảy lên vai Nguyệt An, và từ đó đến nay chưa từng rời đi.' },
    ],
  },
  bong: {
    title: 'Sứa nhỏ từ bên kia vực thẳm',
    after: 'l12',
    facts: [
      ['Thích', 'Bánh còn ấm, đèn lồng, được nắm tua'],
      ['Sợ', 'Lại thấy đói như ngày trước'],
      ['Mơ ước', 'Thuộc hết tên mọi người trong làng'],
    ],
    chapters: [
      { bond: 1, title: 'Con sứa trong rổ bánh', text: 'Khi Sứa Hư Vô tan thành những đốm sáng, có một đốm không biết bay về đâu. Nó đi theo mùi bánh nướng, chui vào rổ và ngủ quên. Sáng hôm sau, Nguyệt An suýt phết bơ lên nó.' },
      { bond: 2, title: 'Nơi chưa từng có ánh sáng', text: 'Ở dưới vực, Bống chỉ biết ánh sáng qua lời mẹ kể. Khi sáu ngọn Đèn Sao còn cháy, chút sáng lọt xuống đáy biển đủ để hai mẹ con nhìn thấy nhau. Một hôm Bống mải đuổi theo một đốm sáng rồi đi lạc. Sau đó các ngọn đèn lần lượt tắt, nước tối dần, và Bống mỗi lúc một đói.' },
      { bond: 4, title: 'Cuốn sổ tên', text: 'Bống nhờ Nguyệt An dạy viết để ghi tên từng người có ngọn đèn mà mình đã nuốt. Mỗi tối nó đến một nhà, xin lỗi, rồi giúp thắp đèn. Đến nhà thứ mười hai, người ta đã để sẵn một chiếc ghế nhỏ ngoài hiên.' },
    ],
  },
};

/** Longer tales shown in the codex once the minion has joined. */
export const MINION_STORY: Record<MinionId, string> = {
  wisp: 'Đốm Linh sinh ra từ những lời hát ru bị bỏ quên trong rừng. Chúng không biết nói, nhưng nếu bạn ngân nga đúng giai điệu, chúng sẽ sáng hơn một chút.',
  goblin: 'Đêm trộm bánh thứ bảy, Gộc bị bác thợ bánh bắt quả tang. Bác không đánh, chỉ hỏi: "Cháu đói à?" Gộc khóc suốt một giờ, rồi tự đẽo một cây chùy để đứng gác trước lò bánh.',
  kitsune: 'Mỗi cái đuôi của Bạch Hồ giữ một mùa đông mà nó từng đi qua. Nó chọn ở lại thung lũng vì đây là nơi đầu tiên có người mời nó vào nhà sưởi ấm.',
  golem: 'Thạch Vệ được dựng lên để giữ con đập cổ. Đập đã không còn, nhưng không ai báo cho ông biết. Khi Nguyệt An đánh thức ông và nói lời cảm ơn, ông mới chịu rời chỗ đứng cũ.',
  unicorn: 'Nàng chỉ xuất hiện vào những đêm có người cầu mong cho ai khác, không phải cho mình. Đêm bà ngoại ốm nặng, sân nhà Nguyệt An nở đầy hoa dạ lan.',
  ember: 'Hỏa Long nở ra từ một hòn than trong bếp nhà Nguyệt An. Nó tin rằng cái ấm trà là mẹ mình, và vẫn chúc ấm trà ngủ ngon mỗi tối.',
  thorn: 'Mộc Long chăm một khu vườn bí mật giữa rừng gai. Nó trồng hoa hồng, nhưng xấu hổ đến mức dọa đuổi bất cứ ai khen vườn đẹp.',
  wyrm: 'Ngày xưa Giao Long từng làm lũ vì cô đơn. Một đứa trẻ thả xuống sông chiếc bánh kèm lời nhắn "Đừng buồn nữa nhé". Từ đó dòng sông chưa bao giờ tràn bờ.',
  storm: 'Lôi Long sợ tiếng sấm của chính mình. Vì thế nó luôn đánh thật nhanh, để cơn giông sớm qua đi.',
  frost: 'Băng Long đi rất khẽ vì sợ làm vỡ băng dưới chân. Mùa hè, lũ trẻ xếp hàng ngồi cạnh nó, và nó giả vờ không thích điều đó.',
  phoenix: 'Mỗi lần tái sinh, Phượng Hoàng quên gần hết mọi thứ. Mun giữ một danh sách những điều nó cần nhớ. Dòng đầu tiên là: "Ngươi có bạn."',
  umbra: 'Ảnh Long từng là chiếc bóng của một con rồng đã khuất. Nó không biết mình là ai khi trời tắt nắng, cho đến khi Mun nói: "Thì là hàng xóm của tớ."',
  aurum: 'Sau khi Đại Triệu Hồi Sư đời đầu ra đi, Kim Long bay lên đỉnh núi chờ một giọng nói quen thuộc. Khi Nguyệt An cất tiếng gọi, nó nghe thấy lòng tốt năm xưa trong giọng cô.',
};

/** Shown in the codex once the enemy has been met. */
export const ENEMY_LORE: Record<EnemyId, string> = {
  slime: 'Vốn chỉ là sương đọng trên lá. Bụi tím từ vực thẳm khiến chúng biết đói.',
  leafSlime: 'Một hạt mầm rơi vào người Nhầy Con và quyết định ở lại. Hai đứa khá hợp nhau.',
  mushroom: 'Cau có vì ai cũng giẫm lên nhà nó. Thành thật mà nói, nó có lý.',
  bat: 'Trước đây chỉ ăn trái chín. Dân làng vẫn treo một rổ mận ngoài hiên, chờ chúng trở lại như xưa.',
  spider: 'Tơ của nó từng được dệt thành khăn cưới. Bụi tím đã làm sợi tơ hóa độc.',
  hellhound: 'Lạc chủ từ lâu lắm rồi. Nó lao về phía mọi ánh đèn, mong một trong số đó là nhà.',
  owlbear: 'Thú rừng hiền lành, thích mật ong và ghét bị đánh thức giữa mùa đông.',
  basilisk: 'Nó hóa đá mọi thứ mình nhìn, nên chưa bao giờ được thấy ai mỉm cười.',
  griffin: 'Từng là kẻ canh trời của thung lũng. Tiếng gọi từ vực thẳm đã át mất lời thề cũ.',
  jellyAether: 'Trôi lên từ biển hư không. Nó chữa lành cho bất cứ ai ở gần, không phân biệt bạn thù.',
  jellyEmber: 'Mang trong mình chút lửa của một ngôi sao đã tắt, và chẳng biết đặt xuống đâu.',
  jellyToxic: 'Nọc của nó thấm xuống tận rễ cây Ngàn Năm. "Ngàn Năm" là tên giống cây bà ngoại trồng, chứ cây còn trẻ lắm.',
  jellySeal: 'Dưới biển sâu, chúng quây lại thành vòng để che cho đàn con. Lên tới đây, chúng vẫn cố che chở cho bất cứ ai đứng gần.',
  bossOwlbear: 'Vua của khu rừng, người giữ giấc ngủ cho muôn thú. Bụi tím bám trên lông khiến nó không sao chợp mắt được.',
  bossBasilisk: 'Từng canh giữ ngôi đền trong đầm lầy. Nó hóa đá kẻ lạ vì tin rằng tượng đá thì không thể bỏ nó mà đi.',
  bossVoid: 'Sinh ra ở nơi chưa từng có ánh sáng. Lần đầu nhìn thấy đèn của thung lũng qua kết giới, nó chỉ muốn lại gần. Rồi nó không biết cách dừng lại.',
  bossHellhound: 'Người gác Đèn Hỏa nuôi nó từ lúc nó còn nằm vừa trong chiếc mũ. Đèn tắt, người đi mãi không về, còn nó ở lại canh phần lửa cuối cùng.',
  bossGriffin: 'Đầu đàn của những kẻ canh trời. Tia sét từ Đèn Lôi đánh trúng nó giữa một vòng bay, và từ đó nó cứ bay mãi vòng ấy trong mơ.',
  bossPrism: 'Mẹ của mọi loài sứa. Bà gom ánh sáng của cả bầu trời để tìm đứa con đi lạc, đến khi chói quá không còn nhìn thấy gì nữa.',
};
