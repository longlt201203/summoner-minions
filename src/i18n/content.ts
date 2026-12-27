import type { Speaker } from './dialogues';
import type {
  BiomeId, ElementId, EnemyId, MinionId, MissionKind, MutationId, ReactionId, RoleId, SpellId, TalentId, TargetPriority, TraitId,
} from '../core/types';

/** All player-facing game content, in Vietnamese. UI chrome lives in `ui.ts`. */

export const HERO = 'Nguyệt An';
export const SPEAKER_TEXT: Record<Speaker, string> = { hero: HERO, cat: 'Mun', bong: 'Bống' };

export const ELEMENT_TEXT: Record<ElementId, string> = {
  fire: 'Hỏa', water: 'Thủy', frost: 'Băng', nature: 'Mộc', storm: 'Lôi', light: 'Quang', shadow: 'Ám',
};

/** The numbers must match `INFUSIONS` in `data/elements.ts`. */
export const INFUSION_TEXT: Partial<Record<ElementId, string>> = {
  fire: 'Cứ hai đòn lại gây thiêu đốt một lần.',
  frost: 'Mang sẵn khiên Băng bằng 30% máu.',
  nature: 'Tự hồi 1,2% máu mỗi giây.',
  storm: 'Di chuyển nhanh hơn 30%.',
  light: 'Giảm thêm 20% sát thương phải nhận.',
  shadow: 'Gây thêm 30% sát thương.',
};

/** The numbers must match `MUTATIONS` in `data/mutations.ts`. */
export const MUTATION_TEXT: Record<MutationId, { name: string; effect: string }> = {
  swift: { name: 'Thần Tốc', effect: 'Di chuyển nhanh hơn 50% và không bị làm chậm. Hãy chặn nó bằng linh thú đỡ đòn.' },
  steadfast: { name: 'Bất Khuất', effect: 'Không thể bị đóng băng, choáng, trói chân hay đẩy lùi. Hãy dồn sát thương vào nó.' },
  vampiric: { name: 'Hút Máu', effect: 'Mỗi đòn trúng linh thú hồi lại 10% máu. Hãy hạ nó từ xa.' },
  volatile: { name: 'Bộc Phá', effect: 'Khi gục ngã sẽ phát nổ, làm bị thương linh thú xung quanh. Đừng để nó đến gần.' },
  evasive: { name: 'Ảo Ảnh', effect: 'Né mỗi đòn thứ ba của linh thú, trừ khi đang có khiên. Phép thuật luôn trúng.' },
  commander: { name: 'Hiệu Triệu', effect: 'Quái vật đứng gần nhanh hơn 25% và đánh đau hơn 30%. Hãy hạ nó trước.' },
  undying: { name: 'Bất Tử', effect: 'Gục ngã lần đầu sẽ đứng dậy với nửa máu.' },
};

export const MISSION_TEXT: Record<MissionKind, (count: number) => string> = {
  reactions: (n) => `Kích hoạt ${n} phản ứng nguyên tố`,
  counterKills: (n) => `Hạ ${n} quái vật bằng đòn khắc hệ`,
  wards: (n) => `Phá ${n} khiên nguyên tố`,
  spells: (n) => (n ? `Dùng phép không quá ${n} lần` : 'Không dùng phép thuật'),
  losses: (n) => (n ? `Mất không quá ${n} linh thú` : 'Không mất linh thú nào'),
  kinds: (n) => `Triệu hồi không quá ${n} loài`,
  barrier: (n) => `Giữ kết giới từ ${n}% trở lên`,
};

export const ROLE_TEXT: Record<RoleId, string> = {
  melee: 'Cận chiến', ranged: 'Tầm xa', tank: 'Đỡ đòn', mana: 'Tạo ma lực',
  elemental: 'Nguyên tố', control: 'Khống chế', support: 'Hỗ trợ', assassin: 'Sát thủ',
};

export const TRAIT_TEXT: Record<TraitId, { name: string; tiers: string[] }> = {
  dragon: { name: 'Long Tộc', tiers: ['2 loài rồng: +12% sức mạnh', '4 loài rồng: +28% sức mạnh'] },
  spirit: { name: 'Linh Thú', tiers: ['2 loài: +10% tốc độ ra đòn', '4 loài: +24% tốc độ ra đòn'] },
  guardian: { name: 'Vệ Binh', tiers: ['2 loài: giảm 12% sát thương nhận', '3 loài: giảm 25% sát thương nhận'] },
};

export const PRIORITY_TEXT: Record<TargetPriority, string> = {
  first: 'Gần kết giới nhất', strongest: 'Nhiều máu nhất', weakest: 'Ít máu nhất', counter: 'Khắc hệ nhất',
};

export const MINION_TEXT: Record<MinionId, { name: string; title: string; ability: string; lore: string }> = {
  wisp: {
    name: 'Đốm Linh', title: 'Ngọn đèn của rừng đêm',
    ability: 'Cứ 10 giây lại ngưng tụ 25 ma lực cho bạn.',
    lore: 'Những đốm sáng này từng dẫn đường cho Nguyệt An khi cô lạc trong rừng hồi bé.',
  },
  goblin: {
    name: 'Gộc Chùy Gai', title: 'Dũng sĩ yêu tinh',
    ability: 'Vung chùy gai đánh mạnh kẻ địch trong 2 ô phía trước.',
    lore: 'Từng là kẻ trộm bánh nướng. Nay thề bảo vệ lò bánh ấy bằng cả mạng sống.',
  },
  kitsune: {
    name: 'Bạch Hồ', title: 'Cáo tuyết chín đuôi',
    ability: 'Phóng hồ hỏa băng giá dọc theo hàng, làm chậm mục tiêu. Bắn được địch bay.',
    lore: 'Chỉ chịu nghe lời sau khi được chải lông đủ chín cái đuôi.',
  },
  golem: {
    name: 'Thạch Vệ', title: 'Người khổng lồ phủ rêu',
    ability: 'Chặn đường bằng thân đá, phản lại 18% sát thương phải chịu và làm choáng địch.',
    lore: 'Ngủ quên ba trăm năm giữa thung lũng. Chim vẫn làm tổ trên vai ông.',
  },
  unicorn: {
    name: 'Kỳ Lân Nguyệt', title: 'Ánh trăng xua bóng tối',
    ability: 'Phóng cầu nguyệt quang dọc theo hàng, nổ lan lên địch đứng gần nhau. Bắn được địch bay.',
    lore: 'Bước chân của nàng khiến hoa dạ lan nở giữa mùa đông.',
  },
  ember: {
    name: 'Hỏa Long', title: 'Rồng than hồng',
    ability: 'Phun lửa thiêu mọi kẻ địch trong 2 ô phía trước, trên cả ba hàng.',
    lore: 'Hay hắt hơi. Rèm cửa nhà Nguyệt An đã thay bốn lần.',
  },
  thorn: {
    name: 'Mộc Long', title: 'Rồng gai độc',
    ability: 'Bắn cầu độc nổ lan sang hàng bên. Độc cộng dồn tối đa 4 lần.',
    lore: 'Ăn chay trường, trừ quái vật.',
  },
  wyrm: {
    name: 'Giao Long', title: 'Chúa sông ngầm',
    ability: 'Gọi sóng dữ đẩy lùi và làm chậm địch mặt đất trên ba hàng.',
    lore: 'Người làng thả bánh xuống sông mỗi rằm. Giao Long chưa quên một chiếc nào.',
  },
  storm: {
    name: 'Lôi Long', title: 'Rồng sấm thân dài',
    ability: 'Phóng tia sét đánh trúng tối đa 3 kẻ địch.',
    lore: 'Đừng xoa đầu trước cơn giông.',
  },
  frost: {
    name: 'Băng Long', title: 'Hơi thở mùa đông',
    ability: 'Phả hàn khí đóng băng mọi kẻ địch trong 2 ô phía trước, trên cả ba hàng.',
    lore: 'Mùa hè là mùa rồng này được yêu quý nhất làng.',
  },
  phoenix: {
    name: 'Phượng Hoàng', title: 'Ngọn lửa bất tử',
    ability: 'Ném cầu lửa nổ lan. Khi gục ngã sẽ hồi sinh một lần từ trứng, thiêu cháy địch xung quanh.',
    lore: 'Mỗi lần tái sinh lại quên mất mình ghét ai.',
  },
  umbra: {
    name: 'Ảnh Long', title: 'Thợ săn bóng tối',
    ability: 'Phóng lưỡi hái bóng tối đuổi theo bất kỳ kẻ địch nào trên chiến trường. Gây gấp đôi sát thương lên mục tiêu dưới 35% máu.',
    lore: 'Sống trong cái bóng của tháp chuông. Chỉ Mun nhìn thấy khi nào nó ở nhà.',
  },
  aurum: {
    name: 'Kim Long', title: 'Vương miện bình minh',
    ability: 'Bắn tia sáng ba hàng. Hào quang tăng 25% sức mạnh cho 8 ô xung quanh.',
    lore: 'Con rồng cuối cùng từng bay cùng Đại Triệu Hồi Sư đời đầu.',
  },
};

export const ENEMY_TEXT: Record<EnemyId, { name: string; ability: string }> = {
  slime: { name: 'Nhầy Con', ability: 'Yếu nhưng đi theo đàn.' },
  leafSlime: { name: 'Nhầy Mầm', ability: 'Khi chết tách thành hai Nhầy Con.' },
  mushroom: { name: 'Nấm Cau Có', ability: 'Khi chết phun bào tử làm linh thú gần đó ra đòn chậm đi.' },
  bat: { name: 'Dơi Huyết', ability: 'Bay qua mọi vật cản. Chỉ đòn tầm xa và rồng đánh trúng.' },
  spider: { name: 'Nhện Tơ Độc', ability: 'Tơ dính làm giảm tốc độ ra đòn của linh thú.' },
  hellhound: { name: 'Khuyển Địa Ngục', ability: 'Lao rất nhanh cho đến khi bị chặn. Nổi điên khi còn nửa máu.' },
  owlbear: { name: 'Gấu Cú', ability: 'Da dày, khó đẩy lùi, đòn đánh rất nặng.' },
  basilisk: { name: 'Tử Xà', ability: 'Đòn thứ ba hóa đá linh thú trong 2 giây.' },
  griffin: { name: 'Điểu Sư', ability: 'Kẻ địch bay cứng cáp, xuyên thẳng đến kết giới.' },
  jellyAether: { name: 'Sứa Thanh Khí', ability: 'Định kỳ hồi máu cho quái vật xung quanh.' },
  jellyEmber: { name: 'Sứa Hỏa Diệm', ability: 'Bắn cầu lửa từ xa, gây thiêu đốt.' },
  jellyToxic: { name: 'Sứa Độc', ability: 'Bắn nọc độc cộng dồn từ xa.' },
  jellySeal: { name: 'Sứa Kết Ấn', ability: 'Cứ 8 giây lại dựng khiên cùng hệ với mình cho quái vật xung quanh. Hãy hạ nó trước.' },
  bossOwlbear: { name: 'Gấu Cú Chúa', ability: 'Thủ lĩnh. Dậm đất làm choáng linh thú xung quanh và nổi điên khi yếu.' },
  bossBasilisk: { name: 'Tử Xà Vương', ability: 'Thủ lĩnh. Hóa đá liên tục và gọi bầy nhện.' },
  bossVoid: { name: 'Sứa Hư Vô', ability: 'Nguồn cơn cuộc xâm lăng. Phát sóng hư vô, gọi dơi và sợ ánh sáng.' },
  bossHellhound: { name: 'Khuyển Vương', ability: 'Thủ lĩnh. Lao tới sau khiên lửa, thiêu đốt mọi thứ nó cắn và gọi thêm Khuyển Địa Ngục.' },
  bossGriffin: { name: 'Điểu Sư Vương', ability: 'Thủ lĩnh biết bay, không linh thú nào chặn được. Đập cánh làm choáng cả vùng và gọi dơi.' },
  bossPrism: { name: 'Sứa Mẫu Lục Sắc', ability: 'Thủ lĩnh. Cứ 18 giây lại đổi nguyên tố và dựng khiên mới. Hãy đem theo nhiều hệ khác nhau.' },
};

export const REACTION_TEXT: Record<ReactionId, { name: string; effect: string }> = {
  melt: { name: 'Tan Chảy', effect: 'Đòn kích hoạt gây gấp đôi sát thương.' },
  blaze: { name: 'Bùng Cháy', effect: 'Nổ lửa lan ra xung quanh.' },
  overload: { name: 'Quá Tải', effect: 'Nổ lan và đẩy lùi mục tiêu.' },
  superconduct: { name: 'Siêu Dẫn', effect: 'Choáng và phá giáp 25% trong 5 giây.' },
  rimeroot: { name: 'Băng Căn', effect: 'Trói chân mục tiêu gần 2 giây.' },
  conduct: { name: 'Dẫn Lôi', effect: 'Sét nảy sang 3 kẻ địch gần đó.' },
  eclipse: { name: 'Nhật Thực', effect: 'Gây thêm sát thương theo máu tối đa.' },
  refraction: { name: 'Khúc Xạ', effect: 'Hoàn lại 5 ma lực.' },
  vaporize: { name: 'Bốc Hơi', effect: 'Đòn kích hoạt gây thêm 80% sát thương.' },
  deepfreeze: { name: 'Đông Cứng', effect: 'Đóng băng mục tiêu 1,6 giây.' },
  electrocharge: { name: 'Điện Thủy', effect: 'Choáng nửa giây và phóng sét sang 2 kẻ địch gần đó.' },
  overgrowth: { name: 'Rễ Nước', effect: 'Trói chân mục tiêu 1,5 giây và gây thêm 30% sát thương.' },
};

export const SPELL_TEXT: Record<SpellId, { name: string; effect: string }> = {
  meteor: { name: 'Sao Băng', effect: 'Gọi sao băng xuống vùng đã chọn, gây sát thương chuẩn rất lớn, bỏ qua nguyên tố và giáp.' },
  blessing: { name: 'Nguyệt Ân', effect: 'Hồi nửa máu và thanh tẩy mọi linh thú, vá lại một phần kết giới.' },
  blizzard: { name: 'Đêm Đông', effect: 'Đóng băng toàn bộ kẻ địch trong 3 giây và gây sát thương chuẩn rất lớn, bỏ qua nguyên tố và giáp.' },
};

export const TALENT_TEXT: Record<TalentId, { name: string; effect: (level: number) => string }> = {
  startMana: { name: 'Bình Ma Lực', effect: (l) => `Bắt đầu trận với thêm ${l * 25} ma lực` },
  manaRegen: { name: 'Suối Nguồn', effect: (l) => `Mỗi 8 giây nhận thêm ${l * 2} ma lực` },
  barrier: { name: 'Kết Giới Dày', effect: (l) => `Kết giới có thêm ${l * 15} độ bền` },
  spellPower: { name: 'Tinh Tú Hộ Mệnh', effect: (l) => `Phép thuật mạnh hơn ${l * 20}%` },
  affinity: { name: 'Luật Tương Khắc', effect: (l) => `Đòn khắc hệ mạnh hơn ${l * 8}%` },
};

export const ACT_TEXT: Record<string, string> = {
  act1: 'Hồi một: Bụi tím', act2: 'Hồi hai: Sáu ngọn Đèn Sao',
};

export const BIOME_TEXT: Record<BiomeId, string> = {
  meadow: 'Đồng Cỏ Sao Khuê', marsh: 'Đầm Lầy Hoàng Hôn', abyss: 'Vực Thẳm Hư Vô',
  ember: 'Triền Núi Than Hồng', glacier: 'Hồ Băng Ngân', sky: 'Đài Sao Khuê',
};

export const LEVEL_TEXT: Record<string, { name: string; blurb: string }> = {
  l1: { name: 'Bìa Rừng Yên Ả', blurb: 'Lũ nhầy đang bò về phía làng. Một khởi đầu nhẹ nhàng.' },
  l2: { name: 'Lối Mòn Nấm Đỏ', blurb: 'Bào tử lơ lửng khắp lối đi. Đừng đứng quá gần.' },
  l3: { name: 'Đồi Gió Hú', blurb: 'Có tiếng vỗ cánh trên đầu. Hãy mang theo đòn tầm xa.' },
  l4: { name: 'Hang Gấu Cú', blurb: 'Mặt đất rung lên. Thủ lĩnh đầu tiên đã thức giấc.' },
  l5: { name: 'Bến Đò Sương', blurb: 'Những con chó lửa lao đi trong màn sương.' },
  l6: { name: 'Đầm Đom Đóm', blurb: 'Ánh sáng xanh kia không phải đom đóm.' },
  l7: { name: 'Rễ Cây Ngàn Năm', blurb: 'Nọc độc thấm vào từng thớ rễ.' },
  l8: { name: 'Ngai Tử Xà', blurb: 'Đừng nhìn vào mắt nó.' },
  l9: { name: 'Cổng Vực', blurb: 'Kết giới cũ đã nứt từ phía bên kia.' },
  l10: { name: 'Cầu Đá Vỡ', blurb: 'Một con đường, và mọi quái vật đều đi qua nó.' },
  l11: { name: 'Đêm Hai Bóng', blurb: 'Hai Gấu Cú Chúa cùng nghe theo một tiếng gọi.' },
  l12: { name: 'Trái Tim Hư Vô', blurb: 'Kết thúc cuộc xâm lăng tại nơi nó bắt đầu.' },
  l13: { name: 'Sườn Núi Tro Ấm', blurb: 'Lũ nhầy đang bốc khói. Có ai đó đã làm đổ lửa của một ngôi sao.' },
  l14: { name: 'Vườn Gai Cháy', blurb: 'Rừng gai vừa mọc vừa cháy. Ngọn đèn đầu tiên nằm đâu đó giữa vườn.' },
  l15: { name: 'Khe Than Hồng', blurb: 'Những con sứa lạ dựng khiên cho cả bầy. Đừng để chúng yên.' },
  l16: { name: 'Hang Khuyển Vương', blurb: 'Nó canh một ngọn đèn như canh ngôi nhà cuối cùng của mình.' },
  l17: { name: 'Bến Băng Ngân', blurb: 'Con thuyền kẹt giữa hồ, và lớp băng đang bước về phía bạn.' },
  l18: { name: 'Đồi Thông Sấm', blurb: 'Mọi thứ ở đây đều chạy nhanh hơn tiếng sấm.' },
  l19: { name: 'Gương Hồ Ngủ Quên', blurb: 'Mặt hồ soi lại những điều người ta giấu đi.' },
  l20: { name: 'Tổ Điểu Sư Vương', blurb: 'Kẻ canh trời năm xưa đã quên mất mình canh giữ điều gì.' },
  l21: { name: 'Bậc Thang Trăng', blurb: 'Ánh sáng cũng có thể là một lớp giáp.' },
  l22: { name: 'Hành Lang Không Bóng', blurb: 'Khi mọi chiếc bóng bỏ đi, chúng đi đâu?' },
  l23: { name: 'Cổng Sáu Màu', blurb: 'Hai thủ lĩnh, sáu nguyên tố, một cánh cổng.' },
  l24: { name: 'Lời Ru Của Biển', blurb: 'Một người mẹ gom hết ánh sáng trên đời để tìm con.' },
  endless: { name: 'Vết Nứt Vô Tận', blurb: 'Quái vật mạnh dần không ngừng. Bạn trụ được bao nhiêu đợt?' },
};
