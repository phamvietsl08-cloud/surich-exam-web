const Q = (q, vi, o, a, e) => ({ q, vi, options: o, answer: a, explain: e });
const T = (vi, sample) => ({ vi, sample });
const translations = {
  'doc-01': [T('Nhiều thanh thiếu niên ngủ không đủ giấc.', 'Many teenagers do not get enough sleep.'), T('Thiếu ngủ có thể ảnh hưởng đến tâm trạng và sức khỏe.', 'Lack of sleep can affect mood and health.'), T('Hãy tắt màn hình một giờ trước khi đi ngủ.', 'Turn off screens one hour before bedtime.')],
  'doc-02': [T('Tình nguyện là làm việc cho người khác mà không được trả tiền.', 'Volunteering means working for others without being paid.'), T('Mai trở nên tự tin hơn sau hai tháng dạy trẻ em.', 'Mai became more confident after teaching children for two months.'), T('Hoạt động tình nguyện giúp học sinh phát triển kỹ năng làm việc nhóm.', 'Volunteering helps students develop teamwork skills.')]
};
const exams = [
  { id: 'doc-03', group: 'Đọc hiểu', title: 'Reading: Learning online', minutes: 20,
    passage: 'Online learning has become popular in recent years. Students can join classes from home with a computer and an internet connection. They can also watch recorded lessons again if they do not understand. However, online learning has some problems. Some students lose motivation because they study alone, and a weak internet connection can interrupt lessons. Teachers say that the best way is to combine online lessons with face-to-face classes.',
    translations: [T('Học trực tuyến đã trở nên phổ biến trong những năm gần đây.', 'Online learning has become popular in recent years.'), T('Học sinh có thể xem lại bài giảng đã ghi hình.', 'Students can watch recorded lessons again.'), T('Cách tốt nhất là kết hợp học trực tuyến với học trực tiếp.', 'The best way is to combine online lessons with face-to-face classes.')],
    questions: [
      Q('Online learning needs ____.', 'Học trực tuyến cần', ['a computer and internet', 'a blackboard', 'a swimming pool', 'a bus'], 0, '"a computer and an internet connection".'),
      Q('What can students do with recorded lessons?', 'Học sinh làm gì với bài ghi hình', ['Delete them', 'Watch them again', 'Sell them', 'Ignore them'], 1, '"watch recorded lessons again".'),
      Q('Why do some students lose motivation?', 'Vì sao mất động lực', ['They study alone', 'They have too many friends', 'Lessons are too short', 'Teachers are strict'], 0, '"because they study alone".'),
      Q('A weak internet connection can ____ lessons.', 'Mạng yếu có thể làm gì với bài học', ['improve', 'interrupt', 'translate', 'record'], 1, '"interrupt lessons".'),
      Q('The word "combine" is closest in meaning to ____.', 'Gần nghĩa với "combine"', ['separate', 'mix', 'forget', 'finish'], 1, 'combine = kết hợp.'),
      Q('Teachers suggest ____.', 'Giáo viên gợi ý', ['only online classes', 'only classroom classes', 'a combination of both', 'no classes'], 2, 'Kết hợp cả hai.')] },
  { id: 'doc-04', group: 'Đọc hiểu', title: 'Reading: A day at the market', minutes: 20,
    passage: 'Every Sunday, my grandmother takes me to the local market near our village. It opens at five in the morning, so we have to get up very early. The market is always crowded and noisy. Sellers shout the prices of vegetables, fish and fruit. My grandmother likes to talk with the sellers and often gets a good price. I help her carry the bags. After shopping, we have a bowl of hot noodles at a small stall. It is my favourite part of the day.',
    translations: [T('Mỗi Chủ nhật, bà đưa tôi đến chợ gần làng.', 'Every Sunday, my grandmother takes me to the local market near our village.'), T('Chợ luôn đông đúc và ồn ào.', 'The market is always crowded and noisy.'), T('Sau khi mua sắm, chúng tôi ăn một bát mì nóng.', 'After shopping, we have a bowl of hot noodles.')],
    questions: [
      Q('When does the market open?', 'Chợ mở cửa lúc nào', ['At five a.m.', 'At seven a.m.', 'At noon', 'At night'], 0, '"opens at five in the morning".'),
      Q('The market is ____.', 'Chợ như thế nào', ['quiet', 'empty', 'crowded and noisy', 'closed'], 2, 'Crowded and noisy.'),
      Q('What does the writer do at the market?', 'Người viết làm gì', ['Sells fish', 'Helps carry bags', 'Cooks noodles', 'Drives a bus'], 1, '"I help her carry the bags".'),
      Q('Why does grandmother talk to the sellers?', 'Vì sao bà nói chuyện với người bán', ['To get a good price', 'To learn English', 'To sell things', 'To take photos'], 0, '"often gets a good price".'),
      Q('The writer\'s favourite part of the day is ____.', 'Phần yêu thích', ['getting up early', 'carrying bags', 'having hot noodles', 'shouting'], 2, 'Ăn mì sau khi mua sắm.'),
      Q('"It" in the last sentence refers to ____.', '"It" chỉ', ['the market', 'having a bowl of noodles', 'Sunday', 'the village'], 1, 'Chỉ việc ăn mì.')] },
  { id: 'doc-05', group: 'Đọc hiểu', title: 'Reading: Saving energy at home', minutes: 20,
    passage: 'Energy is expensive and some sources of energy will run out one day. That is why we should use it wisely. At home, we can switch off lights and fans when we leave a room. We should also unplug chargers and use energy-saving bulbs. Taking a short shower instead of a bath saves both water and energy. If every family follows these simple tips, we will protect the environment and save money.',
    translations: [T('Chúng ta nên sử dụng năng lượng một cách khôn ngoan.', 'We should use energy wisely.'), T('Hãy tắt đèn và quạt khi rời khỏi phòng.', 'Switch off lights and fans when you leave a room.'), T('Nếu mọi gia đình làm theo, chúng ta sẽ bảo vệ môi trường.', 'If every family follows these tips, we will protect the environment.')],
    questions: [
      Q('Why should we use energy wisely?', 'Vì sao dùng năng lượng khôn ngoan', ['It is cheap', 'Some sources will run out', 'It is dangerous', 'It is free'], 1, '"some sources of energy will run out".'),
      Q('What should we do when we leave a room?', 'Làm gì khi rời phòng', ['Leave lights on', 'Switch off lights and fans', 'Open windows', 'Close doors only'], 1, 'Tắt đèn và quạt.'),
      Q('Which is suggested?', 'Điều nào được gợi ý', ['Use energy-saving bulbs', 'Take long baths', 'Keep chargers plugged in', 'Buy more lamps'], 0, 'Energy-saving bulbs.'),
      Q('A short shower saves ____.', 'Tắm nhanh tiết kiệm', ['only time', 'water and energy', 'only money', 'nothing'], 1, '"saves both water and energy".'),
      Q('The word "wisely" is closest in meaning to ____.', 'Gần nghĩa "wisely"', ['carefully', 'noisily', 'slowly', 'quickly'], 0, 'wisely = một cách khôn ngoan.'),
      Q('If families follow the tips, they will ____.', 'Nếu làm theo', ['waste money', 'save money and protect environment', 'use more energy', 'pay more'], 1, 'Câu cuối bài.')] },
  { id: 'doc-06', group: 'Đọc hiểu', title: 'Reading: A famous festival', minutes: 20,
    passage: 'The Mid-Autumn Festival is one of the most popular festivals in Vietnam. It takes place on the fifteenth day of the eighth lunar month. Children carry colourful lanterns and watch lion dances in the street. Families get together to enjoy mooncakes and fruit under the full moon. The festival is also a chance for people to remember the old stories and traditions of their country.',
    translations: [T('Tết Trung thu là một trong những lễ hội phổ biến nhất ở Việt Nam.', 'The Mid-Autumn Festival is one of the most popular festivals in Vietnam.'), T('Trẻ em mang lồng đèn nhiều màu sắc.', 'Children carry colourful lanterns.'), T('Các gia đình cùng ăn bánh trung thu dưới trăng tròn.', 'Families enjoy mooncakes under the full moon.')],
    questions: [
      Q('When is the Mid-Autumn Festival?', 'Trung thu diễn ra khi nào', ['15th day of 8th lunar month', '1st day of January', '5th day of 5th lunar month', '10th of March'], 0, 'Rằm tháng tám.'),
      Q('What do children carry?', 'Trẻ em mang gì', ['Flags', 'Lanterns', 'Books', 'Umbrellas'], 1, 'Colourful lanterns.'),
      Q('What do families eat?', 'Gia đình ăn gì', ['Mooncakes and fruit', 'Noodles only', 'Ice cream', 'Pizza'], 0, 'Mooncakes and fruit.'),
      Q('The festival helps people ____.', 'Lễ hội giúp mọi người', ['forget stories', 'remember traditions', 'go abroad', 'study maths'], 1, 'remember the old stories and traditions.'),
      Q('The word "popular" is opposite in meaning to ____.', 'Trái nghĩa "popular"', ['famous', 'unknown', 'common', 'loved'], 1, 'popular >< unknown.'),
      Q('Where do children watch lion dances?', 'Xem múa lân ở đâu', ['In the street', 'At school', 'On TV only', 'In a cinema'], 0, '"in the street".')] }
];
module.exports = { translations, exams };
