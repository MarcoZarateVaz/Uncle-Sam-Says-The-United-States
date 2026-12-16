"""Añade los textos de la Fase 4 (tienda, inventario, editor de avatar, personajes) a los cinco idiomas.
es y en son revisables; zh, tl y vi son borradores automáticos sin revisar por una persona (S10).
Uso: python3 -I scripts/i18n/add-f4.py   (idempotente: reescribe solo las claves de estos espacios)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"

VALUES = {
 "round": ("Round","Redondo","圆形","Bilog","Tròn"), "oval": ("Oval","Ovalado","椭圆形","Hugis-itlog","Bầu dục"),
 "square": ("Square","Cuadrado","方形","Parisukat","Vuông"), "heart": ("Heart-shaped","Corazón","心形","Hugis-puso","Hình trái tim"),
 "tone1": ("Tone 1","Tono 1","色调 1","Kulay 1","Tông 1"), "tone2": ("Tone 2","Tono 2","色调 2","Kulay 2","Tông 2"),
 "tone3": ("Tone 3","Tono 3","色调 3","Kulay 3","Tông 3"), "tone4": ("Tone 4","Tono 4","色调 4","Kulay 4","Tông 4"),
 "tone5": ("Tone 5","Tono 5","色调 5","Kulay 5","Tông 5"), "tone6": ("Tone 6","Tono 6","色调 6","Kulay 6","Tông 6"),
 "short": ("Short","Corto","短发","Maikli","Ngắn"), "long": ("Long","Largo","长发","Mahaba","Dài"),
 "bun": ("Bun","Moño","发髻","Bun","Búi tóc"), "curly": ("Curly","Rizado","卷发","Kulot","Xoăn"),
 "afro": ("Afro","Afro","爆炸头","Afro","Afro"), "waves": ("Waves","Ondulado","波浪发","Alon-alon","Gợn sóng"),
 "bald": ("Bald","Calvo","光头","Kalbo","Hói"), "braids": ("Braids","Trenzas","辫子","Tirintas","Tết tóc"),
 "mohawk": ("Mohawk","Cresta","莫霍克","Mohawk","Mohawk"),
 "black": ("Black","Negro","黑色","Itim","Đen"), "brown": ("Brown","Castaño","棕色","Kayumanggi","Nâu"),
 "auburn": ("Auburn","Caoba","赤褐色","Auburn","Nâu đỏ"), "blonde": ("Blonde","Rubio","金色","Blonde","Vàng"),
 "gray": ("Gray","Gris","灰色","Abo","Xám"), "white": ("White","Blanco","白色","Puti","Trắng"),
 "blue": ("Blue","Azul","蓝色","Asul","Xanh dương"), "pink": ("Pink","Rosa","粉色","Pink","Hồng"),
 "green": ("Green","Verde","绿色","Berde","Xanh lá"),
 "almond": ("Almond","Almendrados","杏仁眼","Hugis-almendras","Hạnh nhân"), "happy": ("Smiling","Sonrientes","笑眼","Nakangiti","Cười"),
 "star": ("Star","Estrella","星星","Bituin","Ngôi sao"),
 "straight": ("Straight","Rectas","平直","Tuwid","Thẳng"), "arched": ("Arched","Arqueadas","弓形","Arko","Cong"), "thick": ("Thick","Gruesas","浓密","Makapal","Dày"),
 "small": ("Small","Pequeña","小巧","Maliit","Nhỏ"), "wide": ("Wide","Ancha","宽","Malapad","Rộng"), "pointed": ("Pointed","Puntiaguda","高挺","Matangos","Cao"),
 "smile": ("Smile","Sonrisa","微笑","Ngiti","Mỉm cười"), "neutral": ("Neutral","Neutra","平静","Neutral","Bình thường"), "open": ("Open","Abierta","张开","Nakabuka","Mở"),
 "none": ("None","Ninguno","无","Wala","Không"), "stubble": ("Stubble","Barba corta","胡茬","Maikling balbas","Râu ngắn"),
 "full": ("Full beard","Barba completa","络腮胡","Buong balbas","Râu đầy"), "mustache": ("Mustache","Bigote","小胡子","Bigote","Ria mép"),
 "sun": ("Sunglasses","Gafas de sol","太阳镜","Salaming pang-araw","Kính râm"),
 "headscarf": ("Headscarf","Pañuelo","头巾","Panyo sa ulo","Khăn trùm đầu"), "turban": ("Turban","Turbante","缠头巾","Turban","Khăn xếp"),
 "kippah": ("Kippah","Kipá","圆顶小帽","Kippah","Mũ kippah"), "cap": ("Cap","Gorra","棒球帽","Cap","Mũ lưỡi trai"),
 "civic": ("Civic hat","Sombrero cívico","公民礼帽","Sombrerong sibiko","Mũ công dân"),
 "graduation": ("Graduation cap","Birrete","学位帽","Sumbrero ng pagtatapos","Mũ tốt nghiệp"),
 "tophat": ("Top hat","Sombrero de copa","高顶礼帽","Top hat","Mũ chóp cao"),
 "tee": ("T-shirt","Camiseta","T恤","T-shirt","Áo phông"), "hoodie": ("Hoodie","Sudadera","连帽衫","Hoodie","Áo hoodie"),
 "sweater": ("Sweater","Suéter","毛衣","Sweater","Áo len"), "dress": ("Dress","Vestido","连衣裙","Damit","Váy"),
 "suit": ("Suit","Traje","西装","Suit","Bộ vest"), "flagtee": ("Flag T-shirt","Camiseta de bandera","旗帜T恤","T-shirt na may bandila","Áo phông cờ"),
 "robe": ("Robe","Túnica","长袍","Balabal","Áo choàng"),
 "hearing": ("Hearing aid","Audífono","助听器","Hearing aid","Máy trợ thính"), "pin": ("Flag pin","Pin de bandera","旗帜徽章","Pin ng bandila","Huy hiệu cờ"),
 "scarf": ("Scarf","Bufanda","围巾","Bandana","Khăn quàng"), "medal": ("Medal","Medalla","奖牌","Medalya","Huy chương"),
 "torch": ("Torch","Antorcha","火炬","Sulo","Ngọn đuốc"),
 "paper": ("Cardstock","Cartulina","卡纸","Karton","Giấy bìa"), "sky": ("Sky","Cielo","天空","Langit","Bầu trời"),
 "sunset": ("Sunset","Atardecer","日落","Paglubog ng araw","Hoàng hôn"), "field": ("Field","Campo","田野","Bukid","Cánh đồng"),
 "night": ("Night","Noche","夜晚","Gabi","Đêm"), "flag": ("Flag","Bandera","旗帜","Bandila","Lá cờ"),
 "wink": ("Wink","Guiño","眨眼","Kindat","Nháy mắt"), "surprised": ("Surprised","Sorpresa","惊讶","Nagulat","Ngạc nhiên"),
 "confetti": ("Confetti","Confeti","彩纸","Confetti","Giấy rải"), "stars": ("Stars","Estrellas","星星雨","Mga bituin","Những ngôi sao"),
 "fireworks": ("Fireworks","Fuegos artificiales","烟花","Paputok","Pháo hoa"),
}
LAYERS = {
 "face": ("Face shape","Forma del rostro","脸型","Hugis ng mukha","Khuôn mặt"), "skin": ("Skin tone","Tono de piel","肤色","Kulay ng balat","Màu da"),
 "hair": ("Hairstyle","Peinado","发型","Gupit","Kiểu tóc"), "hairColor": ("Hair color","Color de cabello","发色","Kulay ng buhok","Màu tóc"),
 "eyes": ("Eyes","Ojos","眼睛","Mata","Mắt"), "brows": ("Eyebrows","Cejas","眉毛","Kilay","Lông mày"),
 "nose": ("Nose","Nariz","鼻子","Ilong","Mũi"), "mouth": ("Mouth","Boca","嘴巴","Bibig","Miệng"),
 "beard": ("Facial hair","Vello facial","胡须","Balbas","Râu"), "glasses": ("Glasses","Lentes","眼镜","Salamin","Kính"),
 "hat": ("Hats","Sombreros","帽子","Sumbrero","Mũ"), "clothing": ("Clothing","Ropa","衣服","Damit","Quần áo"),
 "accessory": ("Accessories","Accesorios","配饰","Aksesorya","Phụ kiện"), "background": ("Background","Fondo","背景","Background","Nền"),
 "expression": ("Expression","Expresión","表情","Ekspresyon","Biểu cảm"),
 "celebration": ("Celebration effect","Efecto de celebración","庆祝效果","Epekto ng pagdiriwang","Hiệu ứng ăn mừng"),
}
CATS = {
 "clothing": ("Clothing","Ropa","服装","Damit","Quần áo"), "accessories": ("Accessories","Accesorios","配饰","Aksesorya","Phụ kiện"),
 "avatars": ("Avatars","Avatares","形象","Mga avatar","Nhân vật đại diện"), "backgrounds": ("Backgrounds","Fondos","背景","Mga background","Hình nền"),
 "animations": ("Animations","Animaciones","动画","Mga animation","Hiệu ứng"), "protectors": ("Streak protectors","Protectores de racha","连续学习保护器","Streak protector","Bảo vệ chuỗi"),
 "boosters": ("Boosters","Potenciadores","增益道具","Mga booster","Vật tăng cường"), "special": ("Special items","Objetos especiales","特殊物品","Mga espesyal na item","Vật phẩm đặc biệt"),
}
RARITY = {
 "common": ("Common","Común","普通","Karaniwan","Phổ thông"), "uncommon": ("Uncommon","Poco común","少见","Hindi karaniwan","Ít gặp"),
 "rare": ("Rare","Raro","稀有","Bihira","Hiếm"), "epic": ("Epic","Épico","史诗","Epiko","Sử thi"),
}
CHARS = {
 "eagle": (("Eagle guide","Águila guía","老鹰向导","Agila na gabay","Đại bàng dẫn đường"),
           ("Friendly and encouraging. Guides you step by step.","Amable y motivadora. Te guía paso a paso.","友好、鼓舞人心，一步步带你前进。","Magiliw at nakapagpapalakas ng loob. Gagabayan ka nang paunti-unti.","Thân thiện và khích lệ. Dẫn bạn từng bước."),
           ("Hello! Ready to learn together?","¡Hola! ¿Listo para aprender juntos?","你好！准备好一起学习了吗？","Kumusta! Handa ka na bang matuto nang sabay?","Xin chào! Sẵn sàng học cùng nhau chưa?")),
 "historian": (("History professor","Profesor de historia","历史教授","Propesor ng kasaysayan","Giáo sư lịch sử"),
           ("Calm storyteller who connects dates to people.","Narrador tranquilo que une fechas y personas.","沉稳的讲述者，把日期和人物联系起来。","Mahinahong tagapagkuwento na iniuugnay ang mga petsa sa mga tao.","Người kể chuyện điềm tĩnh, gắn ngày tháng với con người."),
           ("Every date has a story. Let's hear it.","Cada fecha tiene una historia. Vamos a oírla.","每个日期都有故事，一起来听听。","May kuwento ang bawat petsa. Pakinggan natin.","Mỗi ngày tháng đều có một câu chuyện. Cùng nghe nhé.")),
 "civics": (("Government specialist","Especialista en gobierno","政府专家","Espesyalista sa pamahalaan","Chuyên gia về chính phủ"),
           ("Clear and precise about how government works.","Claro y preciso sobre cómo funciona el gobierno.","清晰、准确地讲解政府如何运作。","Malinaw at tumpak tungkol sa paggana ng pamahalaan.","Rõ ràng, chính xác về cách chính phủ vận hành."),
           ("Let's see who does what in government.","Veamos quién hace qué en el gobierno.","来看看政府里谁负责什么。","Tingnan natin kung sino ang gumagawa ng ano sa pamahalaan.","Hãy xem ai làm gì trong chính phủ.")),
 "english": (("English specialist","Especialista en inglés","英语专家","Espesyalista sa Ingles","Chuyên gia tiếng Anh"),
           ("Patient with words, loves clear examples.","Paciente con las palabras, ama los ejemplos claros.","对词语很有耐心，喜欢清楚的例子。","Matiyaga sa mga salita at mahilig sa malinaw na halimbawa.","Kiên nhẫn với từ ngữ, thích ví dụ rõ ràng."),
           ("One word at a time. You can do it.","Una palabra a la vez. Tú puedes.","一次一个词，你可以的。","Isang salita bawat pagkakataon. Kaya mo ito.","Từng từ một. Bạn làm được.")),
 "pronunciation": (("Pronunciation coach","Entrenador de pronunciación","发音教练","Coach sa pagbigkas","Huấn luyện viên phát âm"),
           ("Listens closely and celebrates every try.","Escucha con atención y celebra cada intento.","认真倾听，为每次尝试喝彩。","Nakikinig nang mabuti at ipinagdiriwang ang bawat pagsubok.","Lắng nghe kỹ và ăn mừng mỗi lần thử."),
           ("Say it out loud. I'm listening.","Dilo en voz alta. Te escucho.","大声说出来，我在听。","Sabihin mo nang malakas. Nakikinig ako.","Hãy nói to lên. Tôi đang nghe.")),
 "vocabulary": (("Vocabulary helper","Ayudante de vocabulario","词汇助手","Katulong sa bokabularyo","Trợ lý từ vựng"),
           ("Keeps your personal word list tidy.","Mantiene ordenada tu lista personal de palabras.","帮你整理个人单词表。","Pinapanatiling maayos ang iyong listahan ng salita.","Giữ danh sách từ cá nhân của bạn gọn gàng."),
           ("New word? Let's save it.","¿Palabra nueva? Vamos a guardarla.","有新单词吗？我们把它存起来。","May bagong salita? I-save natin.","Có từ mới? Hãy lưu lại.")),
 "talk": (("Conversation partner","Compañero de conversación","对话伙伴","Kausap sa pag-uusap","Bạn trò chuyện"),
           ("Relaxed and curious. Asks follow-up questions.","Relajado y curioso. Hace preguntas de seguimiento.","轻松好奇，会追问后续问题。","Relaks at mausisa. Nagtatanong ng karagdagang tanong.","Thoải mái và tò mò. Hay hỏi tiếp."),
           ("Let's chat. There is no rush.","Conversemos. No hay prisa.","我们聊聊吧，不着急。","Mag-usap tayo. Walang pagmamadali.","Cùng trò chuyện nhé. Không vội.")),
 "interviewer": (("Virtual interviewer","Entrevistador virtual","虚拟面试官","Virtual na tagapanayam","Người phỏng vấn ảo"),
           ("Professional and polite. Practice only, never a real decision.","Profesional y cortés. Solo práctica, nunca una decisión real.","专业有礼，仅用于练习，不会做真实决定。","Propesyonal at magalang. Pagsasanay lamang, hindi tunay na desisyon.","Chuyên nghiệp và lịch sự. Chỉ để luyện tập, không phải quyết định thật."),
           ("Welcome. This is practice. Take your time.","Bienvenido. Esto es práctica. Tómate tu tiempo.","欢迎。这只是练习，慢慢来。","Maligayang pagdating. Pagsasanay ito. Dahan-dahan lang.","Chào mừng. Đây là buổi luyện tập. Cứ thong thả.")),
 "uncle": (("Uncle figure (original design)","Figura de «tío» (diseño original)","“大叔”形象（原创设计）","Tauhang «Tiyo» (orihinal na disenyo)","Nhân vật «chú» (thiết kế gốc)"),
           ("Friendly elder with civic tips. An original character.","Mayor amistoso con consejos cívicos. Personaje original.","友善的长者，分享公民小贴士。原创角色。","Magiliw na nakatatanda na may mga payong sibiko. Orihinal na tauhan.","Người lớn tuổi thân thiện với lời khuyên công dân. Nhân vật gốc."),
           ("A civic tip for you today.","Un consejo cívico para ti hoy.","今天给你一条公民小贴士。","May payong sibiko ako para sa iyo ngayon.","Hôm nay có một lời khuyên công dân cho bạn.")),
}
# (clave, en, es, zh, tl, vi)
UI = {
 "store": {
  "categoriesLabel": ("Categories","Categorías","分类","Mga kategorya","Danh mục"),
  "all": ("All","Todo","全部","Lahat","Tất cả"),
  "balance": ("Stars: {{count}}","Estrellas: {{count}}","星星：{{count}}","Mga bituin: {{count}}","Sao: {{count}}"),
  "price": ("Stars: {{count}}","Estrellas: {{count}}","星星：{{count}}","Mga bituin: {{count}}","Sao: {{count}}"),
  "virtualOnly": ("Everything here costs only virtual stars you earn by studying. There are no real payments.","Todo aquí cuesta solo estrellas virtuales que ganas estudiando. No hay pagos reales.","这里的一切只需要通过学习获得的虚拟星星，没有任何真实付款。","Lahat dito ay bayad lamang sa virtual na bituin na kinikita mo sa pag-aaral. Walang tunay na bayad.","Mọi thứ ở đây chỉ tốn sao ảo bạn kiếm được khi học. Không có thanh toán thật."),
  "boostersEmpty": ("There are no boosters yet. Your progress never depends on buying anything.","Todavía no hay potenciadores. Tu progreso nunca depende de comprar algo.","暂时没有增益道具。你的进步从不依赖购买。","Wala pang booster. Ang iyong pag-unlad ay hindi nakadepende sa pagbili.","Chưa có vật tăng cường nào. Tiến bộ của bạn không bao giờ phụ thuộc vào việc mua."),
  "noItems": ("Nothing in this category.","No hay nada en esta categoría.","此分类下没有物品。","Walang laman ang kategoryang ito.","Danh mục này chưa có gì."),
  "owned": ("Owned","Tuyo","已拥有","Pag-aari mo","Đã sở hữu"),
  "free": ("Free","Gratis","免费","Libre","Miễn phí"),
  "locked": ("Locked","Bloqueado","未解锁","Naka-lock","Đang khóa"),
  "claimable": ("Unlock to claim","Se reclama al desbloquear","解锁后领取","I-claim kapag na-unlock","Nhận khi mở khóa"),
  "preview": ("Preview on your avatar","Vista previa en tu avatar","在你的形象上预览","Preview sa iyong avatar","Xem trước trên avatar của bạn"),
  "itemDesc": ("Changes this part of your avatar: {{layer}}.","Cambia esta parte de tu avatar: {{layer}}.","更改你形象的这一部分：{{layer}}。","Binabago ang bahaging ito ng iyong avatar: {{layer}}.","Thay đổi phần này của avatar: {{layer}}."),
  "stock": ("You have {{count}} of {{max}}.","Tienes {{count}} de {{max}}.","你有 {{count}}/{{max}} 个。","Mayroon kang {{count}} sa {{max}}.","Bạn có {{count}}/{{max}}."),
  "requires": ("Requires","Requiere","需要","Kailangan","Yêu cầu"),
  "requirement": {
   "level": ("Reach level {{level}}","Llega al nivel {{level}}","达到 {{level}} 级","Abutin ang level {{level}}","Đạt cấp {{level}}"),
   "streak": ("Reach a {{count}}-day streak","Logra una racha de {{count}} días","连续学习 {{count}} 天","Umabot ng {{count}}-araw na streak","Đạt chuỗi {{count}} ngày"),
   "achievement": ("Earn the medal «{{name}}»","Gana la medalla «{{name}}»","获得奖牌“{{name}}”","Makuha ang medalyang «{{name}}»","Giành huy chương «{{name}}»"),
  },
  "balanceChange": ("Balance change","Cambio de saldo","余额变化","Pagbabago sa balanse","Thay đổi số dư"),
  "balanceBefore": ("Before","Antes","购买前","Bago","Trước"),
  "balanceAfter": ("After","Después","购买后","Pagkatapos","Sau"),
  "missingCoins": ("You need {{count}} more stars.","Te faltan {{count}} estrellas.","还差 {{count}} 颗星星。","Kulang ka pa ng {{count}} bituin.","Bạn còn thiếu {{count}} sao."),
  "earnHint": ("Complete lessons and missions to earn more.","Completa lecciones y misiones para ganar más.","完成课程和任务即可赚取更多。","Tapusin ang mga aralin at misyon para kumita pa.","Hoàn thành bài học và nhiệm vụ để kiếm thêm."),
  "alreadyOwned": ("You already own this","Ya lo tienes","你已拥有","Pag-aari mo na ito","Bạn đã có món này"),
  "maxStock": ("You already have the maximum.","Ya tienes el máximo.","已达到上限。","Nasa maximum ka na.","Bạn đã có tối đa."),
  "buy": ("Buy for {{count}} stars","Comprar por {{count}} estrellas","用 {{count}} 颗星星购买","Bilhin sa halagang {{count}} bituin","Mua với {{count}} sao"),
  "claim": ("Claim","Reclamar","领取","I-claim","Nhận"),
  "boughtMsg": ("Purchase complete. It is saved on this device.","Compra hecha. Queda guardada en este dispositivo.","购买完成，已保存在此设备上。","Tapos na ang pagbili. Naka-save ito sa device na ito.","Đã mua xong. Đã lưu trên thiết bị này."),
  "claimedMsg": ("Claimed. It is saved on this device.","Reclamado. Queda guardado en este dispositivo.","已领取，已保存在此设备上。","Na-claim na. Naka-save ito sa device na ito.","Đã nhận. Đã lưu trên thiết bị này."),
  "goInventory": ("Go to inventory","Ir al inventario","前往物品栏","Pumunta sa imbentaryo","Đến kho đồ"),
  "tryInEditor": ("Try it in the avatar editor","Probar en el editor de avatar","在形象编辑器中试用","Subukan sa editor ng avatar","Thử trong trình chỉnh sửa avatar"),
  "failed": {
   "coins": ("Not enough stars. Nothing was charged.","No alcanzan las estrellas. No se cobró nada.","星星不足，未扣除任何星星。","Kulang ang bituin. Walang siningil.","Không đủ sao. Chưa trừ gì cả."),
   "owned": ("You already own this. Nothing was charged.","Ya lo tienes. No se cobró nada.","你已拥有，未扣除任何星星。","Pag-aari mo na ito. Walang siningil.","Bạn đã có món này. Chưa trừ gì cả."),
   "requirement": ("You do not meet the requirement yet.","Todavía no cumples el requisito.","你还没有满足条件。","Hindi mo pa natutugunan ang kinakailangan.","Bạn chưa đáp ứng yêu cầu."),
   "max": ("You already have the maximum.","Ya tienes el máximo.","已达到上限。","Nasa maximum ka na.","Bạn đã có tối đa."),
   "unknown": ("That item no longer exists.","Ese objeto ya no existe.","该物品已不存在。","Wala na ang item na iyon.","Món này không còn nữa."),
  },
  "consumable": {"protector": {
   "name": ("Streak protector","Protector de racha","连续学习保护器","Streak protector","Bảo vệ chuỗi"),
   "desc": ("Covers a day you miss so your streak stays alive. You can hold up to {{max}}.","Cubre un día que falles para que tu racha siga viva. Puedes tener hasta {{max}}.","遗漏一天时自动保护，让连续记录不中断。最多可持有 {{max}} 个。","Sinasaklaw ang araw na hindi ka nakapag-aral para manatili ang streak. Hanggang {{max}} ang puwede mong hawakan.","Che chắn cho một ngày bạn bỏ lỡ để chuỗi không bị đứt. Giữ được tối đa {{max}}."),
  }},
  "categories": CATS, "layers": LAYERS, "rarity": RARITY, "values": VALUES,
 },
 "inventory": {
  "myAvatar": ("Your saved avatar","Tu avatar guardado","你保存的形象","Ang naka-save mong avatar","Avatar đã lưu của bạn"),
  "count": ("Items acquired: {{count}}","Objetos adquiridos: {{count}}","已获得的物品：{{count}}","Mga nakuhang item: {{count}}","Số món đã nhận: {{count}}"),
  "protectors": ("Streak protectors: {{count}}","Protectores de racha: {{count}}","连续学习保护器：{{count}}","Mga streak protector: {{count}}","Bảo vệ chuỗi: {{count}}"),
  "editAvatar": ("Edit avatar","Editar avatar","编辑形象","I-edit ang avatar","Chỉnh sửa avatar"),
  "showLabel": ("Show","Mostrar","显示","Ipakita","Hiển thị"),
  "show": {"acquired": ("Acquired","Adquiridos","已获得","Nakuha","Đã nhận"), "owned": ("Available","Disponibles","可用","Magagamit","Có thể dùng"), "locked": ("Locked","Bloqueados","未解锁","Naka-lock","Đang khóa"), "all": ("All","Todos","全部","Lahat","Tất cả")},
  "empty": ("You have not acquired anything yet. Earn stars by studying, open chests, or buy something in the store. Free items are under «Available».","Todavía no has adquirido nada. Gana estrellas estudiando, abre cofres o compra algo en la tienda. Los objetos gratuitos están en «Disponibles».","你还没有获得任何物品。通过学习赚取星星、打开宝箱，或去商店购买。免费物品在“可用”中。","Wala ka pang nakukuha. Kumita ng bituin sa pag-aaral, magbukas ng chest, o bumili sa tindahan. Ang mga libreng item ay nasa «Magagamit».","Bạn chưa nhận món nào. Hãy kiếm sao khi học, mở rương hoặc mua ở cửa hàng. Món miễn phí nằm trong «Có thể dùng»."),
  "noLocked": ("Nothing locked in this view.","No hay nada bloqueado en esta vista.","此视图中没有未解锁的物品。","Walang naka-lock sa view na ito.","Không có món nào bị khóa trong chế độ này."),
  "goStore": ("Go to the store","Ir a la tienda","前往商店","Pumunta sa tindahan","Đến cửa hàng"),
  "seeStore": ("See in store","Ver en la tienda","在商店查看","Tingnan sa tindahan","Xem ở cửa hàng"),
  "equip": ("Equip","Equipar","装备","Isuot","Trang bị"),
  "unequip": ("Remove","Quitar","取下","Alisin","Gỡ"),
  "equipped": ("Equipped","Puesto","已装备","Suot","Đang dùng"),
  "displaced": ("Removed because they do not go together: {{names}}.","Se quitó porque no combinan: {{names}}.","因无法搭配而取下：{{names}}。","Inalis dahil hindi bagay: {{names}}.","Đã gỡ vì không kết hợp được: {{names}}."),
  "acquisitions": ("Acquisitions","Adquisiciones","获得记录","Mga nakuha","Lịch sử nhận"),
  "noAcquisitions": ("You have not acquired anything yet.","Todavía no has adquirido nada.","你还没有获得任何物品。","Wala ka pang nakukuha.","Bạn chưa nhận món nào."),
  "acq": {"purchase": ("Bought","Comprado","已购买","Binili","Đã mua"), "unlock": ("Unlocked","Desbloqueado","已解锁","Na-unlock","Đã mở khóa")},
 },
 "avatarEditor": {
  "preview": ("Avatar preview","Vista previa del avatar","形象预览","Preview ng avatar","Xem trước avatar"),
  "unsaved": ("Changes not saved","Cambios sin guardar","更改未保存","Hindi pa na-save ang mga pagbabago","Thay đổi chưa lưu"),
  "layerLabel": ("Part of the avatar","Parte del avatar","形象部位","Bahagi ng avatar","Bộ phận của avatar"),
  "prev": ("Previous option","Opción anterior","上一个选项","Nakaraang opsyon","Lựa chọn trước"),
  "next": ("Next option","Opción siguiente","下一个选项","Susunod na opsyon","Lựa chọn sau"),
  "options": ("Options: {{layer}}","Opciones: {{layer}}","选项：{{layer}}","Mga opsyon: {{layer}}","Lựa chọn: {{layer}}"),
  "lockedWarn": ("These are only a preview and cannot be saved yet: {{names}}.","Son solo una vista previa y aún no se pueden guardar: {{names}}.","这些只是预览，暂时无法保存：{{names}}。","Preview lamang ang mga ito at hindi pa ma-save: {{names}}.","Đây chỉ là xem trước và chưa thể lưu: {{names}}."),
  "save": ("Save avatar","Guardar avatar","保存形象","I-save ang avatar","Lưu avatar"),
  "saved": ("Avatar saved.","Avatar guardado.","形象已保存。","Na-save ang avatar.","Đã lưu avatar."),
  "reset": ("Reset avatar","Restablecer avatar","重置形象","I-reset ang avatar","Đặt lại avatar"),
  "resetBody": ("Your avatar goes back to the one you chose at the start. You keep everything you own.","Tu avatar vuelve al que elegiste al principio. Conservas todo lo que tienes.","你的形象将恢复为最初选择的样子，已拥有的物品都会保留。","Babalik ang iyong avatar sa pinili mo noong simula. Mananatili ang lahat ng pag-aari mo.","Avatar sẽ trở về avatar bạn chọn lúc đầu. Bạn vẫn giữ mọi thứ đã có."),
  "resetDone": ("Avatar reset.","Avatar restablecido.","形象已重置。","Na-reset ang avatar.","Đã đặt lại avatar."),
 },
 "characters": {k: {"name": v[0], "personality": v[1], "hello": v[2]} for k, v in CHARS.items()},
}

def pick(node, i):
    if isinstance(node, tuple): return node[i]
    return {k: pick(v, i) for k, v in node.items()}

def tree_chars(i):
    return {k: {"name": v[0][i], "personality": v[1][i], "hello": v[2][i]} for k, v in CHARS.items()}

for i, lang in enumerate(L):
    f = root / f"{lang}.json"
    data = json.loads(f.read_text(encoding="utf-8"))
    for ns, node in UI.items():
        data[ns] = tree_chars(i) if ns == "characters" else pick(node, i)
    # Las pantallas de tienda, inventario y avatar ya no son «próximamente».
    for k in ("store", "inventory", "avatar"):
        data.get("coming", {}).get("features", {}).pop(k, None)
    f.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("ok")
