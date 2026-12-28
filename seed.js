// Đề mẫu do chúng tôi tự soạn (nội dung gốc). Admin có thể thêm/xóa/nhập đề thêm.
const Q = (q, vi, o, a, e) => ({ q, vi, options: o, answer: a, explain: e });

module.exports = [
  {
    id: 'mini-01', group: 'Mini test', title: 'Mini test đề 1', minutes: 30,
    questions: [
      Q('Choose the word whose underlined part is pronounced differently: A. h<u>ea</u>t B. m<u>ea</u>t C. br<u>ea</u>d D. s<u>ea</u>t', 'Chọn từ có phần gạch chân phát âm khác', ['heat', 'meat', 'bread', 'seat'], 2, 'bread /bred/ đọc /e/, các từ còn lại đọc /iː/.'),
      Q('Choose the word whose main stress is different.', 'Chọn từ có trọng âm chính khác', ['teacher', 'student', 'machine', 'garden'], 2, 'machine /məˈʃiːn/ nhấn âm 2, còn lại nhấn âm 1.'),
      Q('She ____ to school every day.', 'Cô ấy đi học mỗi ngày', ['go', 'goes', 'going', 'gone'], 1, 'Chủ ngữ ngôi thứ 3 số ít, thì hiện tại đơn: goes.'),
      Q('If it rains tomorrow, we ____ at home.', 'Nếu ngày mai mưa, chúng tôi sẽ ở nhà', ['stay', 'stayed', 'will stay', 'would stay'], 2, 'Câu điều kiện loại 1: If + hiện tại đơn, will + V.'),
      Q('He is interested ____ learning English.', 'Anh ấy hứng thú với việc học tiếng Anh', ['on', 'in', 'at', 'with'], 1, 'be interested in + V-ing.'),
      Q('My brother ____ football when I came home.', 'Anh trai tôi đang chơi bóng khi tôi về nhà', ['plays', 'is playing', 'was playing', 'has played'], 2, 'Hành động đang diễn ra trong quá khứ: quá khứ tiếp diễn.'),
      Q('This is the book ____ I bought yesterday.', 'Đây là cuốn sách tôi mua hôm qua', ['who', 'which', 'whose', 'where'], 1, 'Đại từ quan hệ thay cho vật: which.'),
      Q('The Great Wall is ____ than the Eiffel Tower.', 'Vạn Lý Trường Thành dài hơn tháp Eiffel', ['long', 'longer', 'longest', 'more long'], 1, 'So sánh hơn của tính từ ngắn: longer.'),
      Q('I have lived here ____ 2015.', 'Tôi sống ở đây từ năm 2015', ['for', 'since', 'in', 'during'], 1, 'since + mốc thời gian.'),
      Q('"Would you like some tea?" – "____"', 'Bạn có muốn uống trà không?', ['Yes, I do.', 'Yes, please.', 'No, I wouldn\'t.', 'I like tea.'], 1, '"Yes, please." là cách đáp lại lời mời lịch sự.'),
      Q('The letter ____ by my mother yesterday.', 'Lá thư được mẹ tôi viết hôm qua', ['wrote', 'was written', 'is written', 'has written'], 1, 'Câu bị động quá khứ đơn: was + V3.'),
      Q('He asked me ____ I was going.', 'Anh ấy hỏi tôi đang đi đâu', ['where', 'what', 'who', 'when'], 0, 'Tường thuật câu hỏi Wh-: where I was going.'),
      Q('You ____ wear a helmet when riding a motorbike. It is the law.', 'Bạn phải đội mũ bảo hiểm khi đi xe máy', ['can', 'might', 'must', 'may'], 2, 'must diễn tả sự bắt buộc.'),
      Q('Look at the sign: "No parking". It means you ____ park here.', 'Biển báo cấm đỗ xe', ['must', 'mustn\'t', 'needn\'t', 'can'], 1, 'mustn\'t = cấm.'),
      Q('She is good ____ playing the piano.', 'Cô ấy chơi piano giỏi', ['at', 'on', 'for', 'to'], 0, 'be good at + V-ing.'),
      Q('I wish I ____ a bird so that I could fly.', 'Ước gì tôi là một con chim', ['am', 'was', 'were', 'be'], 2, 'Câu ước không có thật ở hiện tại: I wish I were...'),
      Q('The word "enormous" is closest in meaning to ____.', 'Từ "enormous" gần nghĩa nhất với', ['tiny', 'huge', 'quiet', 'weak'], 1, 'enormous = rất lớn, huge.'),
      Q('The word "scarce" is opposite in meaning to ____.', 'Từ trái nghĩa với "scarce" (khan hiếm)', ['rare', 'plentiful', 'limited', 'small'], 1, 'scarce >< plentiful.'),
      Q('Not only ____ the exam, but she also got a scholarship.', 'Cô ấy không chỉ đậu kỳ thi mà còn nhận học bổng', ['she passed', 'did she pass', 'she did pass', 'passed she'], 1, 'Đảo ngữ sau Not only: did she pass.'),
      Q('He apologized ____ being late.', 'Anh ấy xin lỗi vì đến muộn', ['for', 'of', 'about', 'to'], 0, 'apologize for + V-ing.')
    ]
  },
  {
    id: 'doc-01', group: 'Đọc hiểu', title: 'Reading: Why sleep matters', minutes: 20,
    passage: 'Many teenagers do not get enough sleep. Doctors say that students between 13 and 18 years old need about eight to ten hours of sleep every night. However, many of them go to bed late because they play games or use their phones. As a result, they feel tired at school and find it hard to concentrate. Lack of sleep can also affect their mood and health. To sleep better, experts suggest turning off screens one hour before bedtime, keeping the bedroom quiet and dark, and going to bed at the same time every day.',
    questions: [
      Q('What is the best title for the passage?', 'Tiêu đề phù hợp nhất', ['Games for teenagers', 'The importance of sleep for teenagers', 'How to use phones', 'Doctors and hospitals'], 1, 'Cả bài nói về tầm quan trọng của giấc ngủ với thanh thiếu niên.'),
      Q('How many hours of sleep do teenagers need?', 'Thanh thiếu niên cần ngủ bao nhiêu giờ', ['5 to 6', '6 to 7', '8 to 10', '11 to 12'], 2, '"about eight to ten hours".'),
      Q('Why do many teenagers go to bed late?', 'Vì sao nhiều bạn đi ngủ muộn', ['They study all night', 'They play games or use phones', 'They work', 'They are not tired'], 1, '"they play games or use their phones".'),
      Q('The word "concentrate" is closest in meaning to ____.', 'Từ "concentrate" gần nghĩa với', ['focus', 'forget', 'travel', 'wake'], 0, 'concentrate = focus (tập trung).'),
      Q('Which is NOT suggested by experts?', 'Điều nào KHÔNG được chuyên gia khuyên', ['Turn off screens before bed', 'Keep the bedroom quiet', 'Go to bed at the same time', 'Drink coffee at night'], 3, 'Bài không nhắc đến cà phê.'),
      Q('Lack of sleep can affect ____.', 'Thiếu ngủ ảnh hưởng đến', ['only health', 'only mood', 'mood and health', 'nothing'], 2, '"affect their mood and health".'),
      Q('"They" in line 3 refers to ____.', '"They" chỉ', ['doctors', 'teenagers', 'phones', 'experts'], 1, 'They = many of them = teenagers.'),
      Q('True or False: Students feel full of energy when they sleep late.', 'Đúng/Sai: Ngủ muộn thì học sinh tràn đầy năng lượng', ['True', 'False', 'Not given', 'Maybe'], 1, 'Bài nói họ cảm thấy mệt.')
    ]
  },
  {
    id: 'doc-02', group: 'Đọc hiểu', title: 'Reading: Volunteering', minutes: 20,
    passage: 'Volunteering means working for others without being paid. Every summer, thousands of students in our city join volunteer programs. Some clean beaches and parks, some teach children in poor areas, and others visit old people in nursing homes. Volunteering helps students develop communication skills and teamwork. It also makes them more responsible and thankful for what they have. Mai, a ninth-grade student, said, "At first I was shy, but after teaching little children for two months, I became more confident."',
    questions: [
      Q('Volunteering means ____.', 'Tình nguyện nghĩa là', ['working for money', 'working for others without pay', 'staying at home', 'studying abroad'], 1, 'Định nghĩa ở câu đầu.'),
      Q('When do many students join volunteer programs?', 'Khi nào học sinh tham gia', ['Every winter', 'Every summer', 'Every spring', 'Every weekend only'], 1, '"Every summer".'),
      Q('Which activity is NOT mentioned?', 'Hoạt động nào KHÔNG được nhắc', ['Cleaning beaches', 'Teaching children', 'Visiting old people', 'Building houses'], 3, 'Không nhắc xây nhà.'),
      Q('Volunteering helps students develop ____.', 'Giúp học sinh phát triển', ['laziness', 'communication skills', 'bad habits', 'shyness'], 1, '"communication skills and teamwork".'),
      Q('How did Mai feel after teaching children?', 'Mai cảm thấy thế nào', ['More shy', 'More confident', 'Bored', 'Angry'], 1, '"I became more confident".'),
      Q('The word "responsible" is closest to ____.', 'Gần nghĩa với "responsible"', ['careless', 'reliable', 'noisy', 'lazy'], 1, 'responsible = có trách nhiệm, đáng tin cậy.'),
      Q('Mai is a ____ student.', 'Mai là học sinh lớp', ['sixth-grade', 'seventh-grade', 'eighth-grade', 'ninth-grade'], 3, '"ninth-grade".'),
      Q('The passage is mainly about ____.', 'Bài chủ yếu nói về', ['summer weather', 'benefits of volunteering', 'nursing homes', 'English lessons'], 1, 'Lợi ích của hoạt động tình nguyện.')
    ]
  },
  {
    id: 'kt-01', group: 'Bài kiểm tra', title: 'Kiểm tra từ vựng 1', minutes: 15,
    questions: [
      Q('"environment" nghĩa là gì?', '', ['môi trường', 'chính phủ', 'giáo dục', 'sức khỏe'], 0, 'environment = môi trường.'),
      Q('"achievement" nghĩa là gì?', '', ['sự thất bại', 'thành tích', 'sự lo lắng', 'cuộc họp'], 1, 'achievement = thành tích.'),
      Q('"borrow" nghĩa là gì?', '', ['cho mượn', 'mượn', 'mua', 'bán'], 1, 'borrow = mượn (từ ai); lend = cho mượn.'),
      Q('"dangerous" nghĩa là gì?', '', ['an toàn', 'nguy hiểm', 'thú vị', 'yên tĩnh'], 1, 'dangerous = nguy hiểm.'),
      Q('"discover" nghĩa là gì?', '', ['che giấu', 'khám phá', 'phá hủy', 'quên'], 1, 'discover = khám phá.'),
      Q('"customer" nghĩa là gì?', '', ['khách hàng', 'nhân viên', 'chủ nhà', 'thợ may'], 0, 'customer = khách hàng.'),
      Q('"public transport" nghĩa là gì?', '', ['xe cá nhân', 'phương tiện công cộng', 'xe tải', 'máy bay riêng'], 1, 'public transport = phương tiện công cộng.'),
      Q('"traditional" nghĩa là gì?', '', ['hiện đại', 'truyền thống', 'tương lai', 'nhanh'], 1, 'traditional = truyền thống.'),
      Q('"pollution" nghĩa là gì?', '', ['sự ô nhiễm', 'sự giải trí', 'sự tăng trưởng', 'sự im lặng'], 0, 'pollution = ô nhiễm.'),
      Q('"energy" nghĩa là gì?', '', ['năng lượng', 'khoảng cách', 'địa chỉ', 'tai nạn'], 0, 'energy = năng lượng.'),
      Q('"improve" nghĩa là gì?', '', ['làm tệ hơn', 'cải thiện', 'lặp lại', 'rời đi'], 1, 'improve = cải thiện.'),
      Q('"healthy" nghĩa là gì?', '', ['khỏe mạnh', 'giàu có', 'nổi tiếng', 'mệt mỏi'], 0, 'healthy = khỏe mạnh.'),
      Q('"expensive" nghĩa là gì?', '', ['rẻ', 'đắt', 'miễn phí', 'cũ'], 1, 'expensive = đắt.'),
      Q('"journey" nghĩa là gì?', '', ['chuyến đi', 'bữa ăn', 'bài học', 'trò chơi'], 0, 'journey = chuyến đi.'),
      Q('"recycle" nghĩa là gì?', '', ['vứt bỏ', 'tái chế', 'đốt', 'chôn'], 1, 'recycle = tái chế.')
    ]
  }
].map(e => { const x = require('./seed2'); return x.translations[e.id] ? { ...e, translations: x.translations[e.id] } : e; }).concat(require('./seed2').exams);
