// Tieng Anh: dich chu dang hien tren trang. Ma tro choi van viet tieng Viet; tep nay thay chu sau khi trang ve xong.
// Moi dong: tieng Viet|English. So trong cau viet la #, giu dung thu tu. Cau ghep thi dich tung ve. @ la ten hoac la bai.
// Ngon ngu khac: moi thu tieng mot tep g/ngu<ma>.js cung khoa voi bang nay, chi tai khi nguoi choi chon. Them dong o day thi them vao moi tep do.
const EN_TU = `
Dữ liệu không hợp lệ|Invalid data
Tiến Lên Đếm Lá|Tien Len Card Count
Đếm lá|Card count
Mỗi lá #|# per card
Mỗi lá giá # chip.|Each card costs # chips.
Giữ trước # (# lá), chơi xong trả lại phần dư.|# (# cards) is held up front; the rest is returned after the hand.
Về nhất thì ba nhà còn lại trả theo số lá còn trên tay, mỗi lá bằng mức đặt.|The other three pay the winner for each card left, at your bet per card.
Cóng (chưa đánh được lá nào) tính # lá.|Skunked (no card played) counts as # cards.
Mỗi con # còn trên tay tính thêm # lá.|Each # left in hand adds # cards.
Một nhà trả nhiều nhất # lá.|A player pays at most # cards.
Tới trắng: mỗi nhà trả # lá.|Instant win: each player pays # cards.
Người về nhất nhận số chip thu được, trừ #% phế (làm tròn xuống).|The winner collects the chips less a #% rake (rounded down).
Thần Tài #x#|Wealth God #x#
Kho Ngọc Cổ|Ancient Jade Vault
Bài Cào|Three Card Cao
Ba lá so nút|Three cards, closest to nine
Ba Tây|Three Faces
# nút|# pts
Bù|Zero
Nhà cái hơn điểm|Dealer scores higher
Bạn hơn điểm|You score higher
Bằng điểm|Tied score
Thắng bằng Ba Tây|Win with Three Faces
Bạn và nhà cái mỗi bên ba lá.|You and the dealer get three cards each.
Điểm là hàng đơn vị của tổng ba lá: A tính #, # đến # theo số, # J Q K tính #.|Your score is the last digit of the three-card total: A is #, # to # count as shown, # J Q K count #.
Ba lá đều là J, Q, K là Ba Tây, lớn nhất.|Three cards all J, Q or K make Three Faces, the top hand.
Sau đó # nút xuống # nút, thấp nhất là Bù (# nút).|Then # down to # points; the lowest is Zero (# points).
Không so chất.|Suits do not matter.
Hệ số là số chip nhận lại, gồm cả tiền đặt.|Multipliers are the total returned, stake included.
Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.|Fractional chips are rounded at random, exact on average.
Bộ # lá xáo mới mỗi ván.|A fresh #-card deck is shuffled every round.
Vòng Quay Lộc|Lucky Fortune Wheel
Ô x#|Slice x#
Bánh xe có # ô bằng nhau, ô nào cũng có cơ hội # phần #.|The wheel has # equal slices, each with a # in # chance.
Lộc|Luck
Leo Tháp|Tower Climb
Dễ|Easy
Khó|Hard
Cực khó|Extreme
Chân tháp|Tower base
Chọn độ khó, chọn mức rồi vào tháp|Pick a difficulty and a bet, then enter the tower
Vào tháp|Enter tower
Chọn một ô ở tầng #|Pick a tile on floor #
Tầng #: đang giữ # chip|Floor #: holding # chips
Qua một tầng mới được dừng|Clear one floor to cash out
Xuống tháp ở tầng #.|Left the tower at floor #.
Sập bẫy!|Trapped!
Mức dễ: mỗi tầng # ô, # ô bẫy.|Easy: # tiles per floor, # of them trapped.
Mức vừa: mỗi tầng # ô, # ô bẫy.|Medium: # tiles per floor, # of them trapped.
Mức khó: mỗi tầng # ô, # ô bẫy.|Hard: # tiles per floor, # of them trapped.
Mức cực khó: mỗi tầng # ô, # ô bẫy.|Extreme: # tiles per floor, # of them trapped.
Bẫy rút ngẫu nhiên lúc bạn chọn ô.|Traps are drawn at random the moment you pick.
Trúng bẫy mất mức đặt; qua đủ # tầng thì tự lấy thưởng.|A trap loses the bet; clearing all # floors pays out automatically.
Tổng trả về lý thuyết khoảng #%, dừng ở tầng nào và độ khó nào cũng vậy.|Theoretical return is about #%, whatever floor you stop at and whatever difficulty.
Tầng #, ô #|Floor #, tile #
Tầng #, ô #: bẫy|Floor #, tile #: trap
Tầng #, ô #: an toàn|Floor #, tile #: safe
Cào Thẻ|Scratch Card
Mua thẻ|Buy card
Mở hết|Reveal all
Cào ở đây|Scratch here
Lớp phủ để cào|Scratch cover
Chọn mức rồi mua thẻ|Pick a bet and buy a card
Chip đã chốt lúc mua. Cào hoặc bấm Mở hết|Chips were settled at purchase. Scratch or tap Reveal all
Không trúng.|No win.
Không trúng|No win
Ba hình giống nhau|Three of a kind
Nhận lại|Returns
Vương miện|Crown
Viên ngọc|Gem
Chuông vàng|Golden bell
Đèn lồng|Lantern
Ngôi sao|Star
Cỏ bốn lá|Four-leaf clover
Đồng xu|Coin
Ba vương miện, x#.|Three crowns, x#.
Ba viên ngọc, x#.|Three gems, x#.
Ba chuông vàng, x#.|Three golden bells, x#.
Ba đèn lồng, x#.|Three lanterns, x#.
Ba ngôi sao, x#.|Three stars, x#.
Ba cỏ bốn lá, x#.|Three four-leaf clovers, x#.
Ba đồng xu, x#.|Three coins, x#.
Hạng giải rút ngẫu nhiên lúc mua theo bảng trên, chip chốt ngay.|The prize tier is drawn at random from the table above when you buy, and chips settle at once.
Cào chỉ để xem.|Scratching only reveals it.
Thẻ không trúng: xáo # hình, mỗi loại đúng # hình, rồi lấy # hình.|Losing card: # symbols, exactly # of each kind, are shuffled and # are taken.
Thẻ trúng: # hình trúng, # ô còn lại lấy từ các loại khác (mỗi loại nhiều nhất #), rồi xáo vị trí.|Winning card: # winning symbols, the other # cells come from other kinds (at most # each), then positions are shuffled.
Hai hình giống nhau không được gì.|Two of a kind pays nothing.
Loại nào cũng xếp như nhau, không cố làm cho giống sắp trúng.|Every kind is placed the same way; no card is arranged to look like a near win.
Hệ số là số chip nhận lại, gồm cả giá thẻ.|The multiplier is the chips returned, card price included.
Poker Đổi Bài|Draw Poker
Giữ|Hold
Chạm lá muốn giữ|Tap the cards to hold
Đang có|Current
Chưa có bộ|No hand yet
Giữ cả năm lá|Hold all five
Đổi # lá|Draw # cards
Đã đặt|Bet
Chia năm lá.|Five cards are dealt.
Chạm để giữ, rồi đổi các lá còn lại một lần.|Tap to hold, then draw the rest once.
Trả theo năm lá sau khi đổi.|Paid on the five cards after the draw.
Tổng trả về lý thuyết khoảng #% khi giữ bài theo cách tối ưu, giữ cách khác thì thấp hơn.|Theoretical return is about #% with optimal holds; other holds return less.
Thỏi vàng|Gold ingot
Cóc ngậm tiền|Money toad
Hồ lô ngọc|Jade gourd
Tiền cổ|Old coin
Quạt trầm|Sandalwood fan
Hũ vàng|Pot of gold
# đường trúng|# winning lines
Chưa trúng|No win
# Hũ vàng|# Pots of gold
# Thỏi vàng|# Gold ingots
# Cóc ngậm tiền|# Money toads
# Hồ lô ngọc|# Jade gourds
# Tiền cổ|# Old coins
# Quạt trầm|# Sandalwood fans
Hũ vàng thay được mọi hình, đường có Hũ vàng thay hình được nhân đôi.|The Pot of gold stands in for any symbol, and a line it completes pays double.
# cách trúng|# ways to win
Ngọc bích|Jade disc
Trống đồng|Bronze drum
Đỉnh đồng|Bronze urn
Cổ kiếm|Old sword
Hồng ngọc|Ruby
Lam ngọc|Sapphire
Lục ngọc|Emerald
Mặt nạ ngọc|Jade mask
La bàn cổ|Old compass
# cột ×|# reels ×
# La bàn|# compasses
Chip nhận cho một cách trúng ở mức đặt #, với # · # · # cột liền nhau|Chips per winning way at a # bet, for # · # · # reels in a row
Hình giống nhau ở các cột liền nhau tính từ trái là trúng, ở hàng nào cũng được.|Matching symbols on neighbouring reels from the left win, on any row.
Số cách bằng số ô khớp của từng cột nhân với nhau, các hình cộng dồn.|Ways are the matching cells on each reel multiplied together; all symbols add up.
Mặt nạ ngọc chỉ ra ở ba cột giữa và thay mọi hình trừ La bàn.|The jade mask lands on the three middle reels and replaces any symbol but the compass.
La bàn tính ở ô bất kỳ, # · # · # cái trở lên.|Compasses count anywhere: # · # · # or more.
Bảng xếp hạng|Leaderboard
Xem sự kiện|View event
Danh sách sự kiện|Event list
Có thưởng chưa nhận|Reward waiting
Hôm nay không hiện nữa|Don't show again today
Số ván|Rounds
Thưởng|Reward
Chưa đủ ván|Keep playing
Chưa đủ điều kiện|Not eligible yet
Hết suất|None left
Tham gia|Join
Bắt đầu #/#/#|Starts #/#/#
Bắt đầu #/#/# #:#|Starts #/#/# #:#
Kết thúc #/#/#|Ends #/#/#
Kết thúc #/#/# #:#|Ends #/#/# #:#
Mỗi ngày một lần|Once a day
Tài khoản tạo trong # ngày gần đây|Accounts created in the last # days
Điểm danh # ngày liên tiếp|Check in # days in a row
Mỗi người tối đa # lần nhận|Up to # claims per person
Tổng # suất|# rewards in total
Bạn đã nhận đủ số lần của sự kiện này|You have claimed this event the maximum number of times
Sự kiện này đã hết suất|All rewards for this event have been claimed
Bạn chưa đủ điều kiện nhận|You are not eligible yet
Đường ra vịnh lớn|Out to the big bay
Chơi càng nhiều ván|The more rounds you play
mở thêm mức thưởng|the more rewards unlock
Sổ nhiệm vụ|Mission book
Thử mỗi trò vài ván để nhận chip|Try a few rounds of each game for chips
Lì xì tân thủ|Newcomer red envelope
Quà cho tài khoản mới tạo|A gift for new accounts
Bảy ngày thắp đèn|Seven days of lanterns
Điểm danh đủ chuỗi để nhận thưởng|Complete the check-in streak to claim
Đi điểm danh|Go check in
Đang tải…|Loading…
# tài khoản nhiều chip nhất.|Top # accounts by chips.
Chip chỉ để chơi, không có giá trị tiền.|Chips are for play only and have no cash value.
Đổi điểm|Redeem points
Đăng nhập ở mục Tính năng để đổi điểm.|Log in from the Menu to redeem points.
Khung ảnh|Avatar frame
Danh hiệu|Title
Nhận # chip|Get # chips
Đã có|Owned
Đổi|Redeem
Không dùng|None
Chưa có món nào.|No items yet.
Đã đổi xong|Redeemed
Chỉ đổi được đồ dùng trong trò, không đổi ra tiền hay quà.|In-game items only, never cash or gifts.
Tỉ lệ trả về lý thuyết của trò này: khoảng #%.|Theoretical return for this game: about #%.
Tỉ lệ trả về lý thuyết của trò này: khoảng #% mỗi bước.|Theoretical return for this game: about #% per step.
Thắng nhận lại x# mức đặt.|A win returns x# your bet.
# con thì nhận lại x#|# matches returns x#
x# tiền đặt.|x# your bet.
Số đơn nhận lại x#.|A single number returns x#.
#-#/#-# nhận lại x#.|#-#/#-# returns x#.
Đỏ/Đen|Red/Black
Chẵn/Lẻ|Even/Odd
Tá và Cột nhận lại x#.|Dozens and columns return x#.
nhận x#|pays x#
Rồng, Hổ nhận lại x#|Dragon and Tiger return x#
Hòa x#|Tie x#
Con nhận lại x#|Player returns x#
Cái x#|Banker x#
Đỏ/Đen, Chẵn/Lẻ, #-#/#-# nhận lại x#.|Red/Black, Even/Odd, #-#/#-# return x#.
Áp dụng như nhau cho mọi người chơi.|The same for every player.
Chip lẻ được làm tròn lên hoặc xuống ngẫu nhiên, cơ hội đúng bằng phần lẻ.|Fractional chips round up or down at random, with odds equal to the fraction.
Trò chơi|Games
Hôm nay|Today
Tìm kiếm|Search
Thể loại|Categories
★ Yêu thích|★ Favorites
Casino Live|Live Casino
Bàn chung, mọi người cùng xem một kết quả. Người chia là hình minh họa.|Shared tables, everyone sees the same result. The dealer is an illustration.
Cần máy chủ|Server required
Đang nối…|Connecting…
Bàn trống, mời vào|Open table
# người đang ngồi|# seated
Mang về ví|Move to wallet
Bạn còn|You have
chip ở bàn Live|chips at the live tables
Bàn chung|Shared table
Hình minh họa|Illustration
Luật|Rules
Khóa cược|Bets closed
Mở|Result
Đang nối|Connecting
Mời đặt cược|Place your bets
Đã khóa cược|Bets are closed
Đã khóa cược, chờ mở|Bets are closed, opening soon
Đã khóa cược, đợi ván sau|Bets are closed, wait for the next round
Đã khóa cược, đợi ván sau.|Bets are closed, wait for the next round.
Đang mở ván mới|Starting a new round
Bàn đang tạm đóng|This table is closed for now
Bàn này đang tạm đóng.|This table is closed for now.
Đang nối bàn…|Joining the table…
Đang nối lại…|Reconnecting…
Mất kết nối, đang nối lại… Cược đã nhận vẫn được giữ.|Connection lost, reconnecting… Accepted bets are kept.
Bi đang chạy…|The ball is rolling…
Đang mở…|Revealing…
Không đủ chip ở bàn|Not enough chips at the table
Không đủ chip ở bàn. Mang thêm chip vào.|Not enough chips at the table. Bring more in.
Chip ở bàn|Chips at the table
Ở bàn:|At the table:
Ví:|Wallet:
Số chip mang vào|Chips to bring in
Mang vào bàn|Bring to the table
Mang hết về ví|Return all to wallet
Chỉ xem|Just watch
Ví đang hết chip.|Your wallet is empty.
Rời bàn thì chip còn lại tự về ví. Chip chỉ để chơi, không đổi ra tiền hay quà.|Leaving the table returns your remaining chips to the wallet. Chips are for play only, never for money or gifts.
Đã mang # chip vào bàn|Brought # chips to the table
Đã mang # chip về ví|Returned # chips to the wallet
Ván trước bị ngắt, đã hoàn # chip|The last round was interrupted, # chips refunded
Ván này bị ngắt, chip đặt đã được hoàn.|This round was interrupted, bets were refunded.
Cần đăng nhập để ngồi bàn Live|Log in to sit at a live table
Chip ở bàn chung do máy chủ giữ, nên cần có tài khoản.|Table chips are held by the server, so an account is needed.
Bàn Live do máy chủ OmegaVI chia bài và giữ chip. Trang xem thử này không có máy chủ nên chưa vào được.|Live tables are dealt and held by the OmegaVI server. This preview page has no server, so you cannot join.
Ví vừa thay đổi ở nơi khác, đã nạp số mới. Xem lại rồi bấm lần nữa nếu cần.|Your wallet just changed elsewhere and was reloaded. Check it and try again if needed.
Yêu thích|Favorites
Sự kiện|Events
Vòng quay|Lucky wheel
Đổi chip|Get chips
Tính năng|Menu
Điểm|Points
Khách|Guest
Chip|Chips
Đóng|Close
Điểm danh mỗi ngày nhận # điểm|Check in daily for # points
Một lượt vòng quay miễn phí mỗi ngày|One free wheel spin a day
Chip chỉ để chơi, không quy đổi ra tiền|Chips are for play only and have no cash value
Điểm và chip chỉ dùng trong game: không nạp, không rút, không đổi thưởng.|Points and chips are for play only: no deposits, no withdrawals, no prizes.
Chỉ dành cho người từ # tuổi trở lên.|For players aged # and over only.
Cấp #|Level #
Ghé vịnh mỗi ngày|Visit the bay daily
Điểm danh nhận # điểm|Check in for # points
Quay một vòng|Take a spin
Mỗi ngày một lượt miễn phí|One free spin every day
Bầu cua tôm cá|Gourd, crab, shrimp, fish
Đặt chip, lắc ba viên, vui là chính|Place chips, shake three dice, have fun
Mới|New
Tạm đóng|Closed
Sắp mở|Soon
Điểm danh|Check in
Đã nhận hôm nay|Claimed today
Đang chờ nhận # điểm|# points waiting
Còn # lượt|# spins left
Còn # lá|# cards left
Lịch sử ván|Game history
# ván gần nhất|Last # rounds
# điểm = # chip|# points = # chips
Chưa có trò nào ở đây.|No games here yet.
Bấm ★ trên ô game để thêm vào yêu thích.|Tap ★ on a game to add it to favorites.
Đề xuất|Featured
Khám phá|Discover
Trò bất kỳ|Any game
#/# ván|#/# rounds
Không giới hạn ngày|No end date
Đã nhận|Claimed
Nhận|Claim
Chưa có sự kiện nào.|No events yet.
Nhập mã quà|Enter gift code
Mã quà|Gift code
Nhập mã|Redeem
+# chip|+# chips
+# điểm|+# points
+# lượt quay|+# spins
Đã nhận +# chip|Claimed +# chips
Đã nhận +# điểm|Claimed +# points
Đã nhận +# lượt quay|Claimed +# spins
Sự kiện này không còn nhận được|This event can no longer be claimed
Mã không đúng hoặc đã hết hạn|Wrong or expired code
Bạn đã dùng mã này|You already used this code
Điểm danh # ngày|#-day check-in
Chuỗi hiện tại: # ngày|Current streak: # days
Nhận # điểm|Claim # points
Vòng quay miễn phí|Free lucky wheel
Mai quay tiếp nhé|Come back tomorrow for another spin
Trúng # điểm!|You won # points!
Quay tiếp|Spin again
Điểm dùng được: #|Usable points: #
Điểm khóa: #|Locked points: #
Đang có # chip|You have # chips
Đổi # điểm|Trade # points
Chip chỉ để chơi, không đổi ngược ra điểm, tiền hay quà.|Chips are for play only and cannot be turned back into points, money or gifts.
Tên trò chơi|Game name
Chơi|Play
Xem|View
Không thấy trò nào.|No games found.
# trò|# games
Chưa chơi ván nào.|No rounds played yet.
Âm thanh|Sound
Nhạc nền|Music
Âm lượng|Volume
Giảm chuyển động|Reduce motion
Đồ hoạ|Graphics
Tự động|Automatic
Tự động (Cao)|Automatic (High)
Tự động (Vừa)|Automatic (Medium)
Tự động (Nhẹ)|Automatic (Low)
Cao|High
Nhẹ|Low
Rất nhẹ|Very low
Tự động (Rất nhẹ)|Automatic (Very low)
Máy đang giật nên đã giảm đồ hoạ xuống Vừa.|Your device is lagging, so graphics were lowered to Medium.
Máy đang giật nên đã giảm đồ hoạ xuống Nhẹ.|Your device is lagging, so graphics were lowered to Low.
Máy đang giật nên đã giảm đồ hoạ xuống Rất nhẹ.|Your device is lagging, so graphics were lowered to Very low.
Có thể chỉnh ở mục Đồ hoạ.|You can change this under Graphics.
Trình duyệt đang vẽ bằng phần mềm nên game dễ giật.|Your browser is drawing in software, so games may stutter.
Hãy bật "tăng tốc phần cứng" trong cài đặt trình duyệt (Chrome: Cài đặt, Hệ thống) rồi mở lại.|Turn on "hardware acceleration" in your browser settings (Chrome: Settings, System) and reopen.
Ngôn ngữ|Language
Trò này đang tạm đóng.|This game is closed for now.
Trò này đang được làm, sẽ mở sau.|This game is still being made.
Vào ngay|Play now
Chơi ngay|Play now
Trò được đề xuất|Featured game
Tất cả|All
Xúc xắc|Dice
Bài lá|Cards
Quay hình|Reels
Bàn chơi|Table
Giải trí|Arcade
Tài Xỉu|Big Small
Bầu Cua|Gourd Crab
Xì Dách|Blackjack
Cao Thấp|High Low
Xóc Đĩa|Coin Shake
Tiến Lên|Tien Len
TIẾN LÊN|TIEN LEN
Miền Nam|Southern rules
Phỏm|Phom Rummy
Poker Năm Lá|Five-Card Poker
Phố Đèn Lồng|Lantern Street
Thị Trấn Bụi Đỏ|Red Dust Town
Mỏ Vàng Chuột Chũi|Mole Gold Mine
Rồng Biển Mây|Cloud Sea Dragon
Xưởng Kẹo Trái Cây|Fruit Candy Works
Rương Vịnh Biếc|Emerald Chest
Mẻ Lưới Đầy|Full Net
Long Cung|Dragon Palace
Biển Băng|Frozen Sea
Sông Nước Miền Tây|Western Rivers
Vực Sâu|The Abyss
Diều Gặp Gió|Kite Rider
Thả Bi|Ball Drop
Tài Xỉu Hai Nhịp|Two-Beat Big Small
Thuyền Vượt Sóng|Wave Runner
Đêm Trung Thu|Moon Festival
Đảo Kho Báu|Treasure Island
Bánh Xe Vịnh|Bay Roulette
Rồng Hổ|Dragon Tiger
Quà chào vịnh|Welcome gift
Tặng người mới ghé lần đầu|For first-time visitors
Thắp đèn mỗi ngày|Light a lantern daily
Mỗi ngày thêm một lượt quay|One extra spin every day
Tay lắc bầu cua|Gourd Crab shaker
Chơi đủ # ván Bầu Cua|Play # rounds of Gourd Crab
Mã vịnh đêm|Night bay code
Mã tặng trên kênh cộng đồng|Code from our community channel
Không đủ chip.|Not enough chips.
Thắng # chip|Won # chips
Thua # chip|Lost # chips
Hòa, hoàn chip|Tie, chips returned
Huề vốn|Break even
Đặt cược|Place bets
Mở bài|Reveal
Đang mở bài|Revealing
chạm để xem ngay|tap to skip
Hoàn chip|Chips returned
Chọn Tài hoặc Xỉu|Pick Big or Small
Tài|Big
Xỉu|Small
Tài #-#|Big #-#
Xỉu #-#|Small #-#
Tài x#|Big x#
Xỉu x#|Small x#
Chẵn|Even
Lẻ|Odd
Chẵn x#|Even x#
Lẻ x#|Odd x#
# điểm|# points
bộ ba|triple
bộ ba #|triple #
hệ số #|pays #
đang đặt #|# bet
Đang đặt #|Bet #
# đang đặt #|#, # bet
Thắng ăn #:#.|Wins pay #:#.
Ba viên giống nhau thì cả hai cửa đều thua.|Three of a kind loses on both sides.
Chạm vào con vật để đặt|Tap an animal to bet
Lắc|Shake
Lắc (#)|Shake (#)
Cược lại|Rebet
Gấp đôi|Double
Hoàn trả trung bình khoảng #%|Average return about #%
Xóc (#)|Shake (#)
Xóa đặt|Clear bets
Xóa|Clear
Ra #, #, # con thì ăn #, #, # lần tiền đặt.|#, # or # matches pay #, # or # times the bet.
Đặt thêm hoặc bấm Lắc|Add a bet or tap Shake
Đặt thêm, hết giờ nhà cái tự lắc|Add a bet; the dealer shakes when time runs out
Lắc sau # giây|Shake in #s
Đang lắc|Shaking
Đặt thêm hoặc bấm Xóc|Add a bet or tap Shake
Bầu|Gourd
Cua|Crab
Tôm|Shrimp
Cá|Fish
Gà|Rooster
Nai|Deer
Bài úp|Face-down card
Nhà cái|Dealer
Nhà cái: #|Dealer: #
Bạn|You
Bạn: #|You: #
Chọn mức rồi chia bài|Pick a bet, then deal
Rút thêm|Hit
Dừng|Stand
Dừng (#)|Stop (#)
Chia bài|Deal
Chia nhanh|Fast deal
Tổng cược:|Total bet:
Tổng thắng:|Total win:
Bỏ qua màn chào|Skip intro
Chia bài (#)|Deal (#)
Chia (#)|Deal (#)
Gần # hơn thì thắng, quá # là thua.|Closest to # wins, over # loses.
Nhà cái rút tới #.|Dealer draws to #.
Hai lá đầu được # ăn #:#.|A two-card # pays #:#.
Đang giữ # chip|Holding # chips
đang giữ # chip|holding # chips
Đang giữ # chip (x#)|Holding # chips (x#)
Chọn mức rồi lật lá đầu|Pick a bet, then flip the first card
Cao hơn x#|Higher x#
Không có lá cao hơn|No higher card
Không có lá thấp hơn|No lower card
Thấp hơn x#|Lower x#
Dừng, lấy #|Stop, take #
Lật bài|Flip
Đoán lá sau cao hay thấp hơn.|Guess if the next card is higher or lower.
Bằng nhau tính là thua.|Equal cards lose.
A lớn nhất, # nhỏ nhất.|A is highest, # is lowest.
Đúng!|Correct!
Viên đầu ra #.|First die shows #.
Đặt thêm hoặc mở luôn|Add a bet or open now
Nhịp #: chọn Tài hoặc Xỉu|Beat #: pick Big or Small
Nhịp #: Tài # x#|Beat #: Big # x#
Nhịp #: Xỉu # x#|Beat #: Small # x#
Mở luôn|Open now
Tổng #-# là Tài, #-# là Xỉu, tính cả bộ ba.|Totals #-# are Big and #-# are Small, triples included.
Mở viên đầu xong hệ số đổi theo, bạn được đặt thêm một lần ở cửa bất kỳ.|After the first die opens the odds change and you may bet once more on either side.
# đỏ|# red
# trắng|# white
# đỏ x#|# red x#
# trắng x#|# white x#
# đỏ # trắng|# red # white
# trắng # đỏ|# white # red
# đỏ # trắng x#|# red # white x#
# trắng # đỏ x#|# white # red x#
Chạm vào cửa để đặt|Tap a spot to bet
Đỏ|Red
Trắng|White
Đen|Black
đỏ|red
đen|black
xanh|green
Bốn đồng, mỗi đồng ra đỏ hoặc trắng.|Four coins, each lands red or white.
Chẵn hay Lẻ tính theo số mặt đỏ, # đỏ là Chẵn.|Even or Odd counts the red sides; # red is Even.
Sảnh rồng|Royal flush
Sảnh rồng!|Dragon straight!
Thùng phá sảnh|Straight flush
Tứ quý|Four of a kind
Cù lũ|Full house
Thùng|Flush
Sảnh|Straight
Ba lá|Three of a kind
Hai đôi|Two pair
Đôi J trở lên|Jacks or better
Không có bộ|No hand
Chọn mức rồi quay|Pick a bet, then spin
Quay|Spin
Quay (#)|Spin (#)
Quay nhanh|Fast spin
Năm đường: ba hàng ngang và hai đường chéo.|Five lines: three rows and two diagonals.
Mức đặt chia đều cho năm đường.|The bet is split evenly over five lines.
Ngọc trai thay được mọi hình.|The pearl stands in for any symbol.
# đường trúng.|# winning lines.
Êm|Calm
Vừa|Medium
Gắt|Wild
Chọn mức rồi thả bi|Pick a bet, then drop the ball
Thả bi|Drop ball
Bi chạm chốt thì rẽ trái hoặc phải, cơ hội như nhau.|At each peg the ball goes left or right with equal chance.
Rơi ô nào nhận mức đặt nhân số trên ô.|The slot it lands in multiplies your bet.
Mức Gắt có ô lớn hơn nhưng dễ thua hơn.|Wild has bigger slots but loses more often.
Bi đang rơi...|Ball dropping...
Ô x#.|Slot x#.
Biển êm|Calm sea
Gợn sóng|Ripples
Biển động|Rough sea
Giông bão|Storm
Đã qua # con sóng|Passed # waves
Đã qua # sóng|Passed # waves
Bến|Harbor
Thuyền đã rời bến, vượt con sóng đầu|The boat has left; ride the first wave
Chọn biển, chọn mức rồi ra khơi|Pick a sea and a bet, then set sail
Vượt sóng|Ride wave
Cập bến, lấy #|Dock, take #
Ra khơi|Set sail
Mỗi con sóng ở biển êm có #% qua được.|Each calm-sea wave has a #% chance to pass.
Mỗi con sóng ở gợn sóng có #% qua được.|Each ripple wave has a #% chance to pass.
Mỗi con sóng ở biển động có #% qua được.|Each rough-sea wave has a #% chance to pass.
Mỗi con sóng ở giông bão có #% qua được.|Each storm wave has a #% chance to pass.
Lật thuyền thì mất mức đặt.|If the boat tips you lose the bet.
Qua đủ # sóng tự cập bến.|After # waves it docks by itself.
Cập bến sau # sóng.|Docked after # waves.
Sóng đánh lật thuyền.|A wave tipped the boat.
Thắng lớn|Big win
Xem thử|Demo
Minh họa|Demo
Chạm để tắt|Tap to close
Thắng Lớn|Big Win
Đại Thắng|Huge Win
Siêu Thắng|Super Win
Chạm để tiếp tục|Tap to continue
Ngọc trai|Pearl
Sao biển|Starfish
San hô|Coral
Vỏ ốc|Shell
Sóng|Wave
# Ngọc trai|# Pearls
# Sao biển|# Starfish
# San hô|# Corals
# Vỏ ốc|# Shells
# Sóng|# Waves
Tá #-#|Dozen #-#
Tá #-# đang đặt #|Dozen #-#, # bet
Cột #|Col. #
Cột # đang đặt #|Column #, # bet
#-# đang đặt #|#-#, # bet
Chưa có ván nào|No rounds yet
Lịch sử # ván, mới nhất bên phải|Last # rounds, newest on the right
Đặt lại|Rebet
Đặt lại (#)|Rebet (#)
Đặt thêm cửa khác hoặc bắt đầu|Add another bet or start
Đã đặt lại như ván trước|Same bets as last round
Bánh xe|Wheel
Bi ở ô # đỏ|Ball on # red
Bi ở ô # đen|Ball on # black
Bi ở ô # xanh|Ball on # green
Số #|Number #
Số # đỏ|Number # red
Số # đen|Number # black
Số # xanh|Number # green
Ra # đỏ|Landed on # red
Ra # đen|Landed on # black
Ra # xanh|Landed on # green
Ra # xanh.|Landed on # green.
Chọn chip rồi chạm vào ô để đặt|Pick a chip, then tap a spot to bet
Chọn chip rồi chạm vào cửa để đặt|Pick a chip, then tap a side to bet
Bánh xe một số #, # ô.|Single-# wheel with # pockets.
Số đơn ăn #:#.|Single numbers pay #:#.
Đỏ/Đen, Chẵn/Lẻ, #-#/#-# ăn #:#.|Red/Black, Even/Odd and #-#/#-# pay #:#.
Tá và Cột ăn #:#.|Dozens and columns pay #:#.
Ra số # thì mọi cửa ngoài đều thua.|On # all outside bets lose.
Cửa nào cũng trả về trung bình #%.|Every bet returns #% on average.
Con|Player
Cái|Banker
Hòa|Tie
ăn #:#|pays #:#
Con đôi|Player Pair
Cái đôi|Banker Pair
Đôi hoàn hảo|Perfect Pair
Một bên đôi|Either Pair
Cửa phụ xét theo lá bài, kể cả khi Hòa.|Side bets go by the cards, even on a tie.
Đôi là hai lá đầu của một bên cùng bậc.|A pair is the first two cards of one side having the same rank.
Con đôi, Cái đôi xét riêng từng bên, Một bên đôi là Con hoặc Cái có đôi.|Player Pair and Banker Pair each look at one side; Either Pair wins if Player or Banker has a pair.
Đôi hoàn hảo là đôi cùng chất ở Con hoặc Cái, trả một lần dù cả hai bên đều có.|Perfect Pair is a suited pair on Player or Banker, paid once even if both sides have one.
Tài là cả ván dùng # hoặc # lá, Xỉu là đúng # lá.|Big means the round uses # or # cards, Small means exactly # cards.
Tiền thắng cửa phụ làm tròn xuống.|Side bet winnings round down.
Hệ số cửa phụ|Side bet odds
Con đôi ăn #:#|Player Pair pays #:#
Con đôi nhận x#|Player Pair pays x#
Con đôi #%|Player Pair #%
Cái đôi ăn #:#|Banker Pair pays #:#
Cái đôi nhận x#|Banker Pair pays x#
Cái đôi #%|Banker Pair #%
Đôi hoàn hảo ăn #:#|Perfect Pair pays #:#
Đôi hoàn hảo nhận x#|Perfect Pair pays x#
Đôi hoàn hảo #%|Perfect Pair #%
Một bên đôi ăn #:#|Either Pair pays #:#
Một bên đôi nhận x#|Either Pair pays x#
Một bên đôi #%|Either Pair #%
Tài ăn #:#|Big pays #:#
Tài nhận x#|Big pays x#
Tài #%|Big #%
Xỉu ăn #:#|Small pays #:#
Xỉu nhận x#|Small pays x#
Xỉu #%|Small #%
Xỉu ăn #:#.|Small pays #:#.
Xỉu nhận x#.|Small pays x#.
Xỉu #%.|Small #%.
Hòa #|Tie #
Con #|Player #
Cái #|Banker #
Rồng #|Dragon #
Hổ #|Tiger #
Giày # bộ, trộn lại mỗi ván.|#-deck shoe, shuffled every round.
A tính #, #-J-Q-K tính #, lấy hàng đơn vị.|A counts #, #-J-Q-K count #; only the last digit is used.
Rút lá thứ ba theo luật chuẩn.|Third card follows the standard rules.
Hòa thì cửa Con, Cái được hoàn chip.|On a tie, Player and Banker bets are returned.
Trả về trung bình: Con #%|Average return: Player #%
Cái #%|Banker #%
Hòa #%.|Tie #%.
Tiền thắng cửa Cái làm tròn xuống: đặt # ăn # (còn #%), đặt bội số của # thì đủ.|Banker wins round down: a bet of # wins # (#% return); multiples of # pay in full.
Con thắng.|Player wins.
Cái thắng.|Banker wins.
Hòa.|Tie.
Rồng|Dragon
Hổ|Tiger
Rồng thắng.|Dragon wins.
Hổ thắng.|Tiger wins.
Hòa: cửa Rồng, Hổ được hoàn một nửa|Tie: Dragon and Tiger bets get half back
Mỗi bên một lá từ giày # bộ, trộn lại mỗi ván.|One card each from a #-deck shoe, shuffled every round.
A nhỏ nhất, K lớn nhất, không tính chất.|A is lowest, K is highest; suits do not count.
Hòa thì cửa Rồng, Hổ được hoàn một nửa (làm tròn xuống).|On a tie, Dragon and Tiger bets get half back, rounded down.
Trả về trung bình: Rồng, Hổ #%|Average return: Dragon, Tiger #%
Đỏ #|Red #
Đen #|Black #
Xanh #|Green #
Đứt dây!|String snapped!
Đứt dây|Snapped
Đã thu dây|Reeled in
Diều đang lên.|The kite is rising.
Thu dây trước khi đứt!|Reel in before the string snaps!
Chọn mức rồi thả diều|Pick a bet, then fly the kite
Thu ở #x.|Reeled in at #x.
Dây đứt ở #x|String snapped at #x
Dây đứt ở #x.|String snapped at #x.
# điểm đứt gần nhất|Last # snap points
Diều bay trên trời|Kite in the sky
Sẵn sàng thả|Ready to fly
Đang bay|In flight
Tự thu ở #x|Auto reel at #x
Thu dây|Reel in
Thu dây · #|Reel in · #
Tự thu ở x|Auto reel at x
tắt|off
Thả diều|Fly kite
Hệ số bắt đầu #x và tăng dần.|The multiplier starts at #x and climbs.
Thu dây kịp thì nhận mức đặt nhân hệ số (làm tròn xuống), dây đứt thì mất.|Reel in on time to get your bet times the multiplier, rounded down; if the string snaps you lose it.
Thu được từ #x.|You can reel in from #x.
Cơ hội dây còn tới mốc x là # / x; có ván đứt ngay ở #x.|The chance to reach x is # / x; some rounds snap at once at #x.
Trần #x.|Cap #x.
Đóng cửa sổ diều vẫn bay.|The kite keeps flying if you close the window.
Hệ số nhận tính lúc máy chủ nhận được lệnh thu.|The multiplier is the one when the server receives your request.
Ô tự thu cần số từ # trở lên, hoặc để trống|Auto reel needs a number from # up, or leave it empty
Hàng # cột #: ô chưa lật|Row # column #: hidden
Hàng # cột #: bẫy|Row # column #: trap
Hàng # cột #: ngọc|Row # column #: pearl
Lật một ô trên đảo|Flip a tile on the island
Chọn số bẫy, chọn mức rồi lên đảo|Pick traps and a bet, then land
Trúng bẫy!|You hit a trap!
Mang về # viên ngọc.|Brought back # pearls.
Bẫy|Traps
Số bẫy|Traps
# bẫy|# traps
Ô kế tiếp|Next tile
Ô đầu tiên|First tile
Lấy # chip|Take # chips
Lật ít nhất một ô|Flip a tile first
Lên đảo|Land
Đảo có # ô, trong đó # ô là bẫy (cua dữ hoặc sóng xoáy), chọn ngẫu nhiên lúc bắt đầu.|The island has # tiles; # are traps (angry crabs or whirlpools), placed at random at the start.
Mỗi ô ngọc làm hệ số tăng: # chia cho cơ hội sống sót tới đó, làm tròn xuống.|Each pearl raises the multiplier: # divided by the chance of getting that far, rounded down.
Dừng lúc nào cũng được; trúng bẫy mất mức đặt.|Stop any time; a trap loses the bet.
Lật hết ô ngọc thì tự lấy thưởng.|Flip every pearl and the win is taken for you.
Cá cơm|Anchovy
Cá hề|Clownfish
Cá bướm|Butterflyfish
Cá nóc|Pufferfish
Cá đuối|Ray
Rùa biển|Sea turtle
Mực ống|Squid
Cá kiếm|Swordfish
Cá mập|Shark
Rồng biển|Sea dragon
Rồng biển xuất hiện!|The sea dragon is here!
Cá neon|Neon fish
Cá đuôi vàng|Yellowtail
Cá vàng|Goldfish
Cá chép hoa|Koi
Cá tiên|Angelfish
Hải mã ngọc|Jade seahorse
Cua giáp|Armored crab
Ốc anh vũ|Nautilus
Bạch tuộc đỏ|Red octopus
Cá rồng vàng|Golden arowana
Nghê biển|Sea guardian
Rùa rồng|Dragon turtle
Rùa rồng thức giấc!|The dragon turtle awakens!
Cá tuyết con|Baby cod
Tôm hồng|Pink krill
Cá cờ băng|Ice sailfish
Chim cánh cụt|Penguin
Hải cẩu đốm|Spotted seal
Cua tuyết|Snow crab
Kỳ lân biển|Narwhal
Cá voi trắng|Beluga
Cá voi sát thủ|Orca
Cá voi lưng gù|Humpback whale
Cá voi lưng gù ngoi lên!|The humpback whale rises!
Ốc bươu|Pond snail
Ếch đồng|Field frog
Tôm càng xanh|River prawn
Cua đồng|Field crab
Cá lóc|Snakehead
Rái cá|Otter
Trâu nước|Water buffalo
Rắn hổ mây|King cobra
Ba ba núi|Mountain turtle
Cá sấu chúa|King crocodile
Cá sấu chúa nổi lên!|The king crocodile surfaces!
Cá đèn lồng|Lanternfish
Cá dải lụa|Ribbonfish
Cá mâm lửa|Fire discus
Sứa đèn|Lamp jellyfish
Cá cần câu|Anglerfish
Rùa pha lê|Crystal turtle
Mực lửa|Fire squid
Cá kiếm vàng|Golden swordfish
Tàu ngầm vàng|Golden submarine
Thủy quái|Sea monster
Thủy quái vực sâu trỗi dậy!|The deep monster rises!
Săn Thủy Quái|Monster Hunt
Cá quỷ răng|Fangtooth
Lươn điện|Electric eel
Cá mao quỷ|Demon lionfish
Bọ giáp biển|Giant trilobite
Cá mập búa|Hammerhead shark
Rùa gai|Spiked turtle
Mực ma|Ghost squid
Thằn lằn biển|Mosasaur
Cá giáp cổ|Armored fish
Rắn biển ba đầu|Three-headed sea serpent
Rắn biển ba đầu trồi lên!|The three-headed sea serpent rises!
Nghĩa địa thủy quái.|Monster graveyard.
Lao Săn|Hunting Harpoon
Đại Bác|Great Cannon
Pháo Xoay|Rotary Cannon
Pháo Diệt Quái|Monster Slayer
Săn Thủy Quái dùng giàn pháo săn quái|Monster Hunt uses the monster-hunting battery
bắn lao thép và đạn nổ|fires steel harpoons and explosive shells
bắn lao thép và đạn nổ.|fires steel harpoons and explosive shells.
kỹ năng Xích neo|skills: Anchor chains
Xích neo|Anchor chains
Bom chìm|Depth charge
Mồi máu|Blood bait
Giàn pháo săn quái|Monster-hunting battery
Kéo vùng nổ tới bầy quái rồi thả tay|Drag the blast zone onto the monsters and release
thả bom chìm nổ trong một vòng rộng.|drops depth charges that blast a wide circle.
thả mồi máu gọi thêm quái cỡ lớn|drops blood bait that calls more big monsters
Sân Long Cung.|Dragon Palace court.
Đáy biển băng.|Ice sea floor.
Khúc sông miền Tây.|Western river bend.
Hội đèn dưới vực.|Lantern feast in the deep.
Khóa|Lock
Tự bắn|Auto
Băng|Freeze
Bom|Bomb
Mồi|Bait
Cẩm nang|Guide
Bảng cá|Fish chart
Đặc biệt|Special
Chọn súng|Choose cannon
Thép Xanh|Blue Steel
Lục Bảo|Emerald
Hoàng Kim|Royal Gold
Hỏa Long|Fire Dragon
Cá lớn|Big fish
Cá vừa|Medium fish
Cá nhỏ|Small fish
Nút và kỹ năng|Buttons and skills
Tắt máy chơi cùng|Hide bots
Bật máy chơi cùng|Show bots
Đang bắn # chip mỗi viên.|Shooting # chips per shot.
Bấm vào con muốn ưu tiên khi khóa mục tiêu.|Tap the fish you want the lock to prefer.
Tỉ lệ bắt #%|Catch chance #%
Bắt được nhận #|Catch pays #
Chạm vào cá để khóa|Tap a fish to lock on
Tự bắn đã hết lượt, bấm lại để bắn tiếp|Auto run finished, tap again to continue
: đạn đuổi theo đúng con đã chọn, bỏ qua con khác.|: shots chase the chosen fish and pass the others.
Chạm vào cá để đổi con.|Tap another fish to switch.
Tắt khi đổi súng, hết chip hoặc rời trò.|Stops when you change guns, run out of chips or leave.
: cá đứng yên # giây, miễn phí, hồi # giây.|: fish stay still for # seconds, free, # second cooldown.
Kỹ năng không đổi tỉ lệ bắt: mỗi viên trúng cá luôn trả về lý thuyết #%.|Skills never change the odds: every hit returns a theoretical #%.
Ba súng còn lại do máy điều khiển, không phải người thật.|The other three guns are bots, not real people.
Điểm của máy chỉ để xem, không lấy và không cộng chip của bạn.|Bot points are for show; they never take or add your chips.
Con nào ai bắt được thì người đó nhận; viên của bạn vẫn đúng tỉ lệ như khi chơi một mình.|Whoever catches a fish keeps it; your shots have the same odds as playing alone.
Kỹ năng, khóa mục tiêu và súng máy không đổi tỉ lệ này.|Skills, target lock and bot guns do not change this.
Khóa mục tiêu và kỹ năng|Target lock and skills
Cẩm nang: danh sách cá, hệ số và kỹ năng|Guide: fish list, multipliers and skills
Hoàn|Refund
Kéo lưới|Haul in
Viên|Shots
Lãi lỗ|Net
Chip mỗi viên|Chips per shot
Luật và hệ số|Rules and odds
Vịnh cá.|Fish bay.
Chạm vào đâu súng bắn về đó, giữ tay để bắn liên tục.|Tap to shoot there, hold to keep shooting.
Viên trúng cá có tỉ lệ bắt bằng #% chia cho hệ số của cá; bắt được thì nhận mức đạn nhân hệ số.|A hit catches with a chance of #% divided by the fish's multiplier; a catch pays the shot times that multiplier.
Trả về lý thuyết #% trên mỗi viên trúng cá, không phụ thuộc người chơi hay các viên trước.|The theoretical return is #% per hit, whoever plays and whatever came before.
Đạn nảy tường, không trúng con nào thì được hoàn chip.|Shots bounce off walls; a shot that hits nothing is refunded.
Bấm Kéo lưới hoặc đóng trò để ghi mẻ vào lịch sử.|Tap Haul in or close the game to record the catch.
Mẻ dở vẫn còn, bắn tiếp hoặc bấm Kéo lưới|Your catch is still open: keep shooting or tap Haul in
Chạm vào cá để bắn|Tap a fish to shoot
Vị trí của bạn|Your position
Chọn sảnh|Choose hall
Đổi Pháo|Use Cannon
Súng thường|Standard gun
miễn phí|free
phí #|fee #
Đã về súng thường|Back to the standard gun
Đang dùng pháo|Cannon on
Đang chờ máy chủ, súng tạm dừng|Waiting for the server, the gun is paused
Giá pháo vừa đổi. Bấm Đổi Pháo lại để xem giá mới.|The cannon price just changed. Tap Use Cannon again to see the new price.
Mức của sảnh đã đổi, hãy chọn chip và đặt lại từ đầu|The hall's bets have changed. Pick your chips and bet again from the start
Mức sảnh vừa đổi. Bấm Xóa đặt rồi đặt lại.|The hall's bets just changed. Tap Clear bets, then bet again.
Mức đặt này không còn trong sảnh. Đóng trò rồi mở lại.|This bet is no longer in the hall. Close the game and open it again.
Mức đạn này không còn trong sảnh. Đóng trò rồi mở lại.|This bet is no longer in the hall. Close the game and open it again.
Chưa đổi sang pháo.|You have not switched to the cannon.
mỗi viên # chip|# chips per shot
Đổi sang pháo?|Switch to the cannon?
Phí # chip, không hoàn.|Fee: # chips, non-refundable.
Mỗi viên trừ x# mức đạn, tỉ lệ bắt x#, bắn chậm hơn # lần.|Each shot costs x# the bet, catch chance x#, # times slower.
Đổi, trừ # chip|Switch for # chips
Thôi|Cancel
Không đủ chip để đổi pháo: phí #, bạn còn #.|Not enough chips for the cannon: the fee is #, you have #.
Không đủ chip để đổi pháo.|Not enough chips for the cannon.
Chọn sảnh có mức đạn nhỏ hơn hoặc|Pick a hall with smaller shots or
Phí đổi pháo # chip.|Cannon fee # chips.
Mọi mức đạn bắn cùng một nhịp.|Every bet fires at the same rate.
Tỉ lệ bắt #% · Pháo #%|Catch chance #% · Cannon #%
Pháo #%|Cannon #%
Pháo|Cannon
Phí mỗi lần đổi sang pháo: # chip.|Fee each time you switch to the cannon: # chips.
Phí không hoàn khi về súng thường hoặc rời bàn.|The fee is not refunded when you switch back or leave the table.
Mỗi viên pháo trừ x# mức đạn.|Each cannon shot costs x# the bet.
Tỉ lệ bắt nhân x#, cao nhất #%.|Catch chance is multiplied by #, up to #%.
Pháo bắn chậm hơn # lần.|The cannon fires # times slower.
Tiền thắng vẫn là mức đạn nhân hệ số của cá.|Wins are still the bet times the fish's multiplier.
Viên trượt được hoàn đúng số chip đã trừ.|A missed shot refunds exactly what it cost.
Trả về lý thuyết mỗi viên pháo trúng cá, chưa tính phí đổi: #%.|Theoretical return per cannon hit, before the switching fee: #%.
Trả về lý thuyết mỗi viên pháo trúng cá, chưa tính phí đổi: từ #% đến #% tùy loài.|Theoretical return per cannon hit, before the switching fee: #% to #% depending on species.
Mỗi viên súng thường tốn đúng mức đã chọn, viên pháo tốn theo giá ghi trong cẩm nang.|Standard shots cost the amount you picked; cannon shots cost the price in the guide.
Sảnh Thường|Regular Hall
Sảnh Lớn|Grand Hall
đạn # chip|# chips per shot
đạn #|# per shot
Các sảnh chỉ khác nhau ở mức đạn, hệ số và tỉ lệ bắt như nhau.|Halls differ only in bet per shot; multipliers and catch rates are the same.
Không nối được máy chủ|Cannot reach the server
Tiến độ vừa được cập nhật ở nơi khác.|Your progress was just updated elsewhere.
Đã nạp bản mới nhất.|The latest version is loaded.
Mất kết nối máy chủ.|Lost the server connection.
Sẽ tự lưu lại, bạn đừng đóng trang.|It will save again by itself; please keep the page open.
Bạn đã đăng xuất.|You are logged out.
Đã đăng xuất.|Logged out.
Hãy đăng nhập lại|Please log in again
Đăng nhập ở mục Tính năng để nhập mã quà|Log in from the Menu to redeem codes
Đăng ký|Sign up
Đăng ký mới|Sign up
Đăng nhập|Log in
Đăng xuất|Log out
Tên|Name
Mật khẩu|Password
Mật khẩu và tài khoản|Password and account
Mật khẩu hiện tại|Current password
Mật khẩu mới|New password
Đổi mật khẩu|Change password
Đã đổi mật khẩu.|Password changed.
Gõ mật khẩu để xóa tài khoản|Enter your password to delete the account
Xóa là mất hết chip, điểm và tiến độ, không lấy lại được.|All chips, points and progress will be lost. This cannot be undone.
Xóa tài khoản|Delete account
Đã xóa tài khoản.|Account deleted.
Tên từ # ký tự, mật khẩu từ # ký tự.|Name: # characters or more. Password: # or more.
Mã khôi phục của bạn|Your recovery code
Chỉ hiện một lần này.|This is the only time it will be shown.
Chép ra giấy và cất kỹ: quên mật khẩu thì dùng mã này để đặt lại.|Write it down on paper and keep it safe: if you forget your password, use this code to reset it.
Đừng gửi cho ai.|Do not send it to anyone.
Lỡ mất mã thì tạo mã khác ở Tính năng, mục Mật khẩu và tài khoản.|If you lose the code, create another one in Menu, under Password and account.
Chép mã|Copy code
Tôi đã cất mã|I have saved the code
Máy này không cho chép tự động.|This device does not allow automatic copying.
Mã đã được bôi đen, bạn tự chép nhé.|The code is selected; please copy it yourself.
Lấy lại mật khẩu|Recover your password
Mã khôi phục|Recovery code
Đổi xong thì mọi máy đang đăng nhập bị thoát và bạn nhận một mã khôi phục mới.|After the change, every logged-in device is logged out and you get a new recovery code.
Mất cả mật khẩu lẫn mã khôi phục thì hiện chưa có cách lấy lại tài khoản.|If you lose both your password and your recovery code, there is currently no way to get the account back.
Đặt mật khẩu mới|Set new password
Quay lại đăng nhập|Back to log in
Không nhìn được hình|I can't see the picture
Tạo xong sẽ hiện mã khôi phục đúng một lần: chép lại, quên mật khẩu thì dùng mã đó.|After sign-up, a recovery code is shown only once: write it down and use it if you forget your password.
Quên mật khẩu|Forgot password
Gõ mật khẩu để tạo mã khôi phục|Enter your password to create a recovery code
Mã khôi phục dùng để đặt lại mật khẩu khi quên.|The recovery code lets you reset your password if you forget it.
Tạo mã khôi phục|Create recovery code
Mất kết nối nên chưa biết đã đổi xong chưa.|The connection was lost, so we do not know whether the change went through.
Thử đăng nhập bằng mật khẩu mới trước.|Try logging in with the new password first.
Đăng nhập bằng mật khẩu mới nhé.|Please log in with the new password.
Bạn không cần nhập mã.|You do not need to enter the code.
Đợi # giây rồi bấm Tạo tài khoản, máy sẽ báo khi xong.|Wait # seconds, then tap Create account. You will be told when the wait is over.
Đã đợi xong.|The wait is over.
Bấm Tạo tài khoản nhé.|Tap Create account now.
Bạn đã có mã khôi phục.|You already have a recovery code.
Tạo mã mới thì mã cũ hết hiệu lực.|Creating a new code makes the old one stop working.
Bạn chưa có mã khôi phục dùng được.|You do not have a working recovery code.
Đổi mật khẩu thì mã cũ cũng hết hiệu lực.|Changing your password also makes the old code stop working.
Hãy tạo mã rồi cất kỹ.|Create a code and keep it safe.
Đang có nhiều tài khoản mới được tạo nên cần thêm một bước.|Many new accounts are being created, so one more step is needed.
Nhập mã trong hình rồi bấm lại.|Enter the code in the picture and tap again.
Lượt đợi đã hết hạn.|Your wait has expired.
Nhập mã trong hình, hoặc đợi lại từ đầu.|Enter the code in the picture, or start the wait again.
Chưa đợi đủ thời gian.|You have not waited long enough yet.
Đợi thêm một chút rồi bấm lại.|Wait a little longer and tap again.
Cách đợi này đang hết lượt.|This waiting option is used up for now.
Thử lại sau, nhờ người khác đọc giúp mã, hoặc liên hệ theo mục # của Điều khoản sử dụng.|Try again later, ask someone to read the code for you, or contact us as described in section # of the Terms of Use.
Không đặt lại được.|The password could not be reset.
Kiểm tra tên và mã khôi phục.|Check the name and the recovery code.
Chuyển tiến độ khách sang tài khoản này|Move guest progress to this account
Tiến độ khách vẫn giữ trên máy này, đăng xuất là thấy lại.|Guest progress stays on this device; log out to see it again.
Tạo tài khoản|Create account
Đã có tài khoản|I have an account
Chưa lưu được tiến độ mới nhất.|Your latest progress is not saved yet.
Vẫn đăng xuất?|Log out anyway?
Tiến độ được lưu trên máy chủ.|Your progress is saved on the server.
Tài khoản|Account
Bạn đang chơi kiểu khách.|You are playing as a guest.
Có tài khoản thì chơi tiếp được trên máy khác và nhập được mã quà.|With an account you can play on other devices and redeem codes.
Sai tên hoặc mật khẩu.|Wrong name or password.
Tên này đã có người dùng.|That name is taken.
Tên gồm # đến # chữ cái, số hoặc dấu gạch dưới.|Names use # to # letters, digits or underscores.
Tài khoản này đang bị khóa.|This account is locked.
Phiên đã hết, hãy đăng nhập lại.|Your session ended, please log in again.
Bạn đã nhận quà này rồi|You already claimed this gift
Bạn chưa chơi đủ số ván|You have not played enough rounds
Hôm nay bạn đã điểm danh rồi|You already checked in today
Chip chơi kiểu khách ở lại máy này, không chuyển sang tài khoản. Tài khoản mới có quà chào riêng.|Guest chips stay on this device and do not move to the account. New accounts get their own welcome gift.
Hôm nay bạn đã hết lượt quay|You have no spins left today
Cần ít nhất 10 điểm|You need at least 10 points
Tuyết Lan|Tuyet Lan
Tám Nghĩa|Tam Nghia
Hai Thành|Hai Thanh
Cáo Lém|Sly Fox
Ù!|Full meld!
Thua ù|Lost to full meld
Móm|No meld
đã hạ|melded
# lá|# cards
Đến lượt bạn: bốc nọc|Your turn: draw
Đến lượt bạn: ăn được đấy!|Your turn: you can take it!
Lượt cuối: đánh # lá, phỏm tự hạ và gửi|Last turn: discard # card; melds go down by themselves
Chọn # lá rồi bấm Đánh|Pick # card, then tap Play
Luật chơi|How to play
Người đi đầu # lá, còn lại # lá.|The first player gets # cards, the others #.
Đến lượt: bốc nọc, hoặc ăn lá người trước vừa đánh nếu ghép được phỏm, rồi đánh # lá.|On your turn draw, or take the last discard if it makes a meld, then discard # card.
Phỏm là # hoặc # lá cùng bậc, hoặc dây cùng chất từ # lá (A là #, nhỏ nhất).|A meld is # or # of a rank, or a same-suit run of # or more (A is #, the lowest).
Lá đã ăn phải nằm trong phỏm, không được đánh ra.|A taken card must stay in a meld.
Mỗi người đánh # lượt; lượt cuối tự hạ phỏm và gửi lá vào phỏm đã hạ.|Everyone plays # turns; on the last one melds go down and extra cards are added to them.
Ít điểm lá lẻ nhất thắng, bằng điểm thì ai hạ trước thắng.|Fewest loose points wins; on a tie, whoever melded first wins.
Không có phỏm là móm (cả bốn cùng móm thì so điểm).|No meld ranks last (if nobody has one, points decide).
Ù khi không còn lá lẻ, thắng ngay.|A full meld with no loose cards wins at once.
Tiền bàn giản lược: mỗi người góp mức cược, người nhất nhận # phần trừ #% phế, tiền nhận được làm tròn xuống.|Simple pot: everyone puts in the bet and the winner takes # shares minus a #% fee; the amount received is rounded down.
Không tính ăn chốt, không đền.|No extra payments or penalties.
Bàn đã sẵn, chọn mức rồi chia bài|The table is ready: pick a bet and deal
Nọc #|Deck #
Chưa có lá|No cards
Điểm lẻ của bạn: #|Your loose points: #
Điểm lẻ của bạn:|Your loose points:
Lượt #/#|Turn #/#
Bốc|Draw
Ăn|Take
Đánh|Play
Xếp bài|Sort
Ván mới|New round
Ván mới (#)|New round (#)
Nhất bàn nhận # chip|Winner takes # chips
Lá đã ăn phải giữ lại trong phỏm|A taken card must stay in its meld
Đánh lá này sẽ phá phỏm có lá đã ăn|That would break a meld with a taken card
Bạn ù!|You have a full meld!
Đèn xanh|Blue lantern
Đèn tím|Purple lantern
Quạt giấy|Paper fan
Bánh đào|Peach cake
Trống hội|Festival drum
Mèo tài lộc|Lucky cat
Đầu lân|Lion head
Đèn thần|Magic lantern
Lì xì|Lucky envelope
Lì xì (ô bất kỳ)|Lucky envelope (anywhere)
PHÚC|LUCK
THAY|WILD
MIỄN PHÍ|FREE
Bưởi|Pomelo
Đèn cá chép|Carp lantern
Đèn ông sao|Star lantern
Bánh trung thu|Mooncake
Thỏ ngọc|Jade rabbit
Chú Cuội|Moon man
Chị Hằng|Moon lady
Mặt trăng|Moon
Đủ # hình giống nhau là trúng|# matching symbols win
Chip nhận cho một dòng ở mức đặt #, với #|Chips for one line at a bet of #, with #
# hình liền nhau từ trái sang.|# in a row from the left.
Đèn thần thay mọi hình trừ Lì xì.|The magic lantern stands in for anything but the envelope.
Mỗi dòng trả một lần, lấy mức cao nhất; các dòng cộng dồn.|Each line pays once, its best win; lines add up.
# lì xì trở lên được #|# or more envelopes give #
# lượt miễn phí, tiền thắng trong đó nhân #.|# free spins with wins times #.
Lượt miễn phí tự chạy, không cộng thêm lượt.|Free spins run by themselves and cannot add more.
# dòng cố định, mức đặt chia đều cho # dòng:|# fixed lines, the bet split evenly over # lines:
# dòng|# lines
Tổng trả về lý thuyết #%.|Theoretical return #%.
Tổng trả về lý thuyết khoảng #%.|Theoretical return about #%.
Mỗi ô bốc ngẫu nhiên độc lập.|Every cell is drawn independently at random.
Chip nhận ở mức đặt # khi có #-#|Chips at a bet of # for #-#
từ # hình giống nhau ở ô bất kỳ, chưa nhân hệ số.|# or more matching symbols anywhere, before the multiplier.
Hình trúng nổ tung, hình phía trên rơi xuống và hình mới lấp chỗ trống.|Winning symbols burst, those above fall and new ones fill the gaps.
Hệ số theo từng lần trúng liên tiếp: x#, x#, x#, x#, x#, sau đó giữ x#.|The multiplier for wins in a row: x#, x#, x#, x#, x#, then stays at x#.
# cách|# ways
Hệ số x#|Multiplier x#
Quân A gỗ|Wooden A
Quân K gỗ|Wooden K
Quân Q gỗ|Wooden Q
Ủng da|Leather boot
Nồi đậu|Bean pot
Ngựa gỗ|Rocking horse
Cặp súng lục|Twin revolvers
Huy hiệu x#|x# badge
Tem thư|Stamped letter
Tem thư (ô bất kỳ)|Stamped letter (anywhere)
Đá quặng|Ore
Đèn dầu|Oil lamp
Cuốc|Pickaxe
Xe goòng|Mine cart
Mũ đèn|Lamp helmet
Bó thuốc nổ|Dynamite bundle
Cuốc bạc|Silver pickaxes
Cục vàng|Gold nugget
Quạt lụa|Silk fan
Đồng tiền cổ|Old coins
Hoa sen|Lotus
Cá chép|Carp
Hổ đá|Stone tiger
Phượng|Phoenix
Ngọc rồng|Dragon pearl
Ngọc rồng (ô bất kỳ)|Dragon pearl (anywhere)
Kẹo chanh|Lemon candy
Kẹo nho|Grape candy
Kẹo dâu|Strawberry candy
Kẹo cam|Orange candy
Kẹo dứa|Pineapple candy
Táo bọc đường|Candy apple
Tim thạch|Jelly heart
Kẹo sao|Star candy
Thay hình, tính # ô|Wild, counts as # cells
Phủ kín cột, thay hình|Fills its reel, wild
Từ # cục|# nuggets or more
Vào Giữ Vàng|Starts Hold the Gold
Cộng vào hệ số|Adds to the multiplier
Chip nhận cho mỗi cách ở mức đặt #, với #|Chips for each way at a bet of #, with #
# cột liền nhau từ trái sang.|# reels in a row from the left.
Hình giống nhau ở các cột liền nhau, hàng nào cũng được.|Match symbols on neighbouring reels, on any row.
Số cách bằng tích số ô khớp của từng cột.|The number of ways is the matching cells on each reel multiplied together.
Huy hiệu thay mọi hình trừ Tem thư.|Badges stand in for anything but the letter.
# tem trở lên được #|# or more letters give #
# ngọc trở lên được #|# or more pearls give #
# · # · # lì xì trở lên được # · # · # lượt miễn phí.|# · # · # or more envelopes give # · # · # free spins.
# · # · # lì xì trở lên được # · # · # lượt miễn phí, tiền thắng trong đó nhân #.|# · # · # or more envelopes give # · # · # free spins, with wins times #.
# · # · # ngọc trở lên được # · # · # lượt miễn phí.|# · # · # or more pearls give # · # · # free spins.
# · # · # ngọc trở lên được # · # · # lượt miễn phí, tiền thắng trong đó nhân #.|# · # · # or more pearls give # · # · # free spins, with wins times #.
# · # · # tem trở lên được # · # · # lượt miễn phí, tiền thắng trong đó nhân #.|# · # · # or more letters give # · # · # free spins, with wins times #.
Chip nhận cho một dòng ở mức đặt #, với # · # · # hình liền nhau từ trái sang.|Chips for one line at a bet of #, with # · # · # in a row from the left.
Chip nhận cho mỗi cách ở mức đặt #, với # · # · # cột liền nhau từ trái sang.|Chips for each way at a bet of #, with # · # · # reels in a row from the left.
Cuốc bạc thay mọi hình trừ Cục vàng.|Silver pickaxes stand in for anything but the nugget.
Giữ Vàng|Hold the Gold
Giữ Vàng: cục vàng đứng yên, được # lượt.|Hold the Gold: nuggets stay put and you get # turns.
Mỗi ô trống ở mỗi lượt ra vàng với xác suất #%; có cục mới thì đếm lại # lượt.|Each empty cell has a #% chance of gold on each turn; a new nugget resets the count to # turns.
Hết lượt thì cộng giá trị mọi cục.|When the turns run out, all nugget values are added up.
Mỗi cục mang #|Each nugget is worth #
# chip, số nhỏ ra nhiều hơn.|# chips; small values are more common.
Đầy # ô: thưởng thêm # chip, khoảng # trong # ván.|All # cells filled: # extra chips, about # in # rounds.
Đầy # ô|All # cells filled
Có # lượt, thêm cục mới thì đếm lại|# turns, and a new nugget resets the count
# cục|# nuggets
Rồng thay mọi hình trừ Ngọc rồng.|The dragon stands in for anything but the pearl.
Ngọc được đếm trước khi rồng phủ cột.|Pearls are counted before the dragon covers the reel.
Có trúng thì tổng chip nhân với tổng các số trên Kẹo sao.|A win is multiplied by the sum of the numbers on the star candies.
Không có sao thì nhân #.|With no stars it is times #.
Số trên sao: x# ra # phần, x# ra # phần, x# ra # phần, x# ra # phần.|Star numbers: x# has # parts, x# has # parts, x# has # parts, x# has # parts.
# lượt miễn phí|# free spins
Tiền thắng nhân #|Wins times #
Miễn phí #/#|Free #/#
Xong # lượt miễn phí|# free spins done
Tự quay #|Auto spin #
Thắng:|Won:
Bảng trả thưởng và luật|Payouts and rules
Chưa trúng.|No win.
Nhận #.|Won #.
Đã chạy # lượt miễn phí x#|Ran # free spins x#
Tổng|Total
Tổng #|Total #
Mặt #|Face #
Đôi #|Pair of #
Bộ ba #|Triple #
Bộ ba #:|Triple #:
Bộ ba bất kỳ|Any triple
Ba bất kỳ|Any triple
Cặp #-#|Pair #-#
Cặp #-#:|Pair #-#:
tổng chẵn|even total
tổng lẻ|odd total
Chính|Main
Ra bộ ba thì Tài, Xỉu, Chẵn, Lẻ đều thua.|On a triple, Big, Small, Even and Odd all lose.
Tổng ba viên đúng bằng số đã chọn, tính cả bộ ba.|The three dice add up to your number, triples included.
Một mặt|One face
Mặt ra # viên x#, # viên x#, # viên x#.|Face on # die x#, # dice x#, # dice x#.
Cặp|Pair
Cả hai số cùng xuất hiện: x#.|Both numbers show: x#.
Đôi, ba|Doubles, triples
Đôi: ít nhất hai viên.|Double: at least two dice.
Bộ ba: đủ ba viên.|Triple: all three dice.
Chọn cửa, chạm để đặt chip|Pick a spot and tap to bet
Tổng các ván gần đây|Recent totals
Số x là tổng chip nhận lại cho mỗi chip đặt ở cửa đó, đã gồm chip đặt.|The x number is the chips returned per chip bet there, bet included.
Được đặt nhiều cửa cùng lúc.|You can bet on several spots at once.
Trúng #/# số|Hit #/# numbers
Trúng #/# số.|Hit #/# numbers.
Bóng đã ra|Balls drawn
Đã chọn # số|# numbers picked
Chọn từ # đến # số|Pick # to # numbers
# số, trúng:|# numbers, hit:
Chưa chọn số|No numbers picked
Bớt số lượng chọn nhanh|Fewer quick picks
Chọn nhanh #|Quick pick #
Thêm số lượng chọn nhanh|More quick picks
Quay bóng|Draw balls
Bỏ qua hoạt cảnh|Skip animation
Nặn bát|Squeeze the bowl
Chẵn #|Even #
Lẻ #|Odd #
# đỏ #|# red #
# trắng #|# white #
Kéo bát để mở|Drag the bowl to open
Các ván gần đây|Recent rounds
Luật và bảng trả đầy đủ|Rules and full payouts
Chọn # đến # số trong #.|Pick # to # numbers out of #.
Máy quay # bóng, không trùng nhau.|The machine draws # different balls.
Chip nhận lại bằng mức đặt nhân hệ số theo số trúng, đã gồm chip đặt.|You get your bet times the multiplier for your hits, bet included.
Mức không ghi thì thua.|Hits not listed lose.
Chọn #:|Pick #:
Chọn #|Pick #
trúng # x#|hit # x#
Chỉ được chọn tối đa # số|You can pick up to # numbers
Bóng đang quay...|Drawing balls...
Đang trúng #|# hits so far
Bảy Phong|Bay Phong
Út Diễm|Ut Diem
Năm Khôi|Nam Khoi
Tứ quý heo|Four twos
Tứ quý heo!|Four twos!
Sáu đôi|Six pairs
Sáu đôi!|Six pairs!
Năm đôi|Five pairs
Con không chỉnh riêng|Fish without their own rate
CHẶT CHỒNG!|DOUBLE CHOP!
CHẶT HEO!|TWO CHOPPED!
Bạn về nhất.|You came first.
Nhất!|First!
Bỏ lượt|Pass
Đang nghĩ…|Thinking…
Sắp hết!|Almost out!
Các lá này không thành bộ|These cards do not make a set
Nước đầu phải có #♠|The first play must include #♠
Bạn giữ #♠, hãy đánh trước|You hold #♠, so you start
Tới bạn chặn|Your turn to beat it
Bạn được đánh tự do|Play anything you like
Vòng mới|New trick
Xếp số|Sort by rank
Xếp bộ|Sort by set
Gợi ý|Hint
Bốn nhà cùng góp #, về nhất nhận # chip.|Four players put in # each; first place takes # chips.
Hũ #|Pot #
Bạn đã bỏ lượt|You passed
# nhỏ nhất, # (heo) lớn nhất.|# is lowest, # is highest.
Chất: ♠ < ♣ < ♦ < ♥.|Suits: ♠ < ♣ < ♦ < ♥.
Bộ: rác, đôi, ba, tứ quý, sảnh từ # lá, đôi thông từ # đôi.|Sets: single, pair, triple, four of a kind, straight of # or more, run of # or more pairs.
Sảnh và đôi thông không chứa #.|Straights and pair runs cannot contain a #.
Ván đầu ai giữ #♠ đi trước và phải đánh lá đó.|In the first round whoever holds #♠ starts and must play it.
Ván sau người về nhất đi trước.|After that the last winner starts.
Đã bỏ lượt thì chờ hết vòng.|Once you pass, wait for the next trick.
# đôi thông chặt # heo.|A run of # pairs beats # two.
Tứ quý chặt # heo hoặc đôi heo.|Four of a kind beats # two or a pair of twos.
# đôi thông chặt heo, đôi heo và tứ quý.|A run of # pairs beats a two, a pair of twos and four of a kind.
Bộ cùng loại lớn hơn chặt bộ nhỏ.|A higher set of the same kind beats a lower one.
Tới trắng, thắng ngay: tứ quý heo, sảnh rồng # đến A, sáu đôi.|Instant wins: four twos, a # to A straight, six pairs.
Mỗi nhà góp mức cược.|Everyone puts in the bet.
Về nhất nhận cả bốn phần, trừ #% phế (làm tròn xuống).|First place takes all four shares minus a #% fee, rounded down.
Chỉ tính nhất, không phạt thối heo.|Only first place counts; no penalty for leftover twos.
Máy đếm bài đã ra, giả định nhiều cách chia các lá còn ẩn rồi chơi thử để chọn nước. Máy không nhìn bài của bạn, không can thiệp chia bài hay kết quả.|Bots count the cards already played, imagine many ways the hidden cards may be split and play them out to pick a move. They cannot see your hand and never touch the deal or the result.
Không chặn được, hãy bỏ lượt|You cannot beat this, so pass
Chặn được, nhưng nên giữ bài|You could beat this, but better to hold
Khác|Other
Tự đặt số chip|Custom bet amount
Số chip muốn đặt|Chips to bet
Từ # đến #, đang có|From # to #, you have
Tất tay|All in
Đặt mức này|Use this amount
Nhập số nguyên từ # đến #|Enter a whole number from # to #
Mỗi cửa đặt số nguyên từ # chip.|Each spot takes a whole number of # chips or more.
Các lá đã ra trong lượt|Cards seen this run
Cao hơn|Higher
Thấp hơn|Lower
trúng #/# bậc|wins on #/# ranks
✓ Đúng|✓ Correct
✕ Chưa đúng|✕ Missed
Dừng, lấy|Stop, take
lấy|take
# lì xì|Envelopes: #
# dòng trúng|Winning lines: #
Xác suất|Odds
Kết quả gần nhất của bạn|Your recent results
Đang trúng #/# số|#/# numbers hit so far
Vườn Trái Ngọt|Sweet Fruit Garden
Mận đỏ|Rose apple
Chôm chôm|Rambutan
Khế vàng|Star fruit
Măng cụt|Mangosteen
Thanh long|Dragon fruit
Xoài chín|Ripe mango
Dưa hấu|Watermelon
Hũ mật vàng|Golden honey jar
thay mọi trái|replaces any fruit
Hệ số theo lần nổ|Multiplier per burst
Đủ # trái trên một dây là nổ|# fruits on one line burst
Lần nổ #|Burst #
# dây|# lines
Nổ # lần, nhận #.|# bursts, received #.
Chip nhận cho một dây ở mức đặt #, với # · # · # trái liền nhau, chưa nhân hệ số.|Chips paid per line at a bet of #, for # · # · # fruits in a row, before the multiplier.
# dây cố định, tính từ cột ngoài cùng bên trái.|# fixed lines, counted from the leftmost column.
Mỗi dây trả một lần, các dây cộng dồn.|Each line pays once; lines add up.
Hũ mật vàng chỉ ra ở cột #, #, #.|The golden honey jar appears only in columns #, #, #.
# cột|# reels
hệ số nhân #|multiplier #
(làm tròn)|(rounded)
Lượt đầu|First spin
Tự quay|Auto spin
Số lượt|Spins
Lỗ tối đa (chip)|Max loss (chips)
Không giới hạn|No limit
Dừng khi vào vòng thưởng|Stop on a bonus round
Dừng khi thắng lớn (từ # lần mức đặt)|Stop on a big win (# times the bet or more)
Bắt đầu tự quay|Start auto spin
Dừng tự quay: đã vào vòng thưởng.|Auto spin stopped: bonus round.
Tạm dừng tự quay: đang chờ lưu lên máy chủ.|Auto spin paused: waiting to save to the server.
Dừng tự quay: thắng lớn.|Auto spin stopped: big win.
Dừng tự quay: chạm mức lỗ đã chọn.|Auto spin stopped: loss limit reached.
Trái trúng nổ, trái phía trên rơi xuống và trái mới lấp chỗ trống.|Winning fruit bursts, fruit above falls and new fruit fills the gaps.
Hết dây trúng thì xong ván.|The round ends when no line wins.
Hệ số theo từng lần nổ liên tiếp: x#, x#, x#, x#, x#, sau đó giữ x#.|Multiplier for each burst in a row: x#, x#, x#, x#, x#, then stays at x#.
Đàn cá xếp hình!|Fish formation!
Số viên|Shots to fire
Dừng khi số dư còn|Stop when balance is down to
Để # là không dừng theo số dư.|Leave # for no balance stop.
Bắn|Fire
Số dư đã tới mức dừng, tự bắn đã tắt|Balance reached your stop level, auto fire is off
: chọn số viên (mặc định #) và mức số dư để dừng, mỗi viên vẫn trừ chip như thường.|: pick a shot count (default #) and a balance to stop at; every shot still costs chips.
Chào @|Hello @
Tới lượt @|@'s turn
Yêu thích @|Favorite @
Không chặn được @|This does not beat @
Đánh @|Play @
Bạn đánh @|You play @
Bạn đánh @ và hạ bài|You play @ and meld
@ đánh @|@ plays @
@ đánh @ và hạ bài|@ plays @ and melds
Bạn bỏ lượt|You pass
@ bỏ lượt|@ passes
Bạn bốc nọc|You draw
@ bốc nọc|@ draws
Bạn đang tính|You are thinking
@ đang tính|@ is thinking
Bạn về nhất|You come first
@ về nhất|@ comes first
Bạn ù|You have a full meld
@ ù|@ has a full meld
Bạn đánh|You play
@ đánh|@ plays
Bạn ăn @|You take @
@ ăn @|@ takes @
đôi @|pair of @
ba con @|three @
tứ quý @|four @
sảnh @|straight @
đôi thông @|pair run @
# đôi thông|run of # pairs
, nhận|, winning
NỔ HŨ|JACKPOT
Quảng cáo|Ad
chip|chips
Chỉ dành cho người từ # tuổi|For players aged # and over
‹ Về sảnh|‹ Back to lobby
Giới thiệu bạn bè|Refer a friend
Đầu tư cùng chúng tôi (trò mô phỏng bằng chip)|Invest with us (a chip simulation game)
Đầu tư cùng chúng tôi|Invest with us
OmegaVI · Giới thiệu bạn bè|OmegaVI · Refer a friend
OmegaVI · Đầu tư cùng chúng tôi|OmegaVI · Invest with us
Mã giới thiệu (nếu có)|Referral code (optional)
Số điện thoại|Phone number
Thêm số để xác minh tài khoản sau này.|Add a number to verify your account later.
Lưu số|Save number
Nhập số mới để đổi|Enter a new number to change it
đã xác minh|verified
chưa xác minh.|not verified.
Gửi mã xác minh sẽ có sau.|Sending verification codes is coming later.
Hoa hồng là chip trong trò chơi|Commission is in-game chips
không bán|not sold
không đổi ra tiền|not exchangeable for money
không đổi quà.|not exchangeable for gifts.
không đổi ra tiền.|not exchangeable for money.
Mã của bạn|Your code
Đường dẫn mời|Invite link
Chép đường dẫn|Copy link
Đã chép|Copied
Người giới thiệu bạn|You were referred by
Chương trình đang tạm dừng.|The programme is paused.
Hoa hồng của bạn đang bị khóa.|Your commission is locked.
Chờ nhận|Pending
Cấp|Rank
Thành viên|Member
Đồng|Bronze
Bạc|Silver
Vàng|Gold
Kim Cương|Diamond
Tầng # (F#)|Level # (F#)
F# hoạt động|Active F#
Doanh số nhóm|Group volume
F# hoạt động là F# cược hợp lệ từ # chip.|An active F# is an F# with valid bets of at least # chips.
Cược hợp lệ # ngày|Valid bets, # days
Chưa có ai nhập mã của bạn.|No one has used your code yet.
Hệ số|Factor
Nhận tới|Earns down to
Quản lý|Manager
không có|none
Thưởng doanh số F# trong tháng|Monthly F# volume bonus
Tối đa # chip mỗi ngày.|Up to # chips per day.
Sổ hoa hồng|Commission ledger
Ngày|Date
Khoản|Item
Từ|From
Tính trên|Calculated on
Cược|Bet
Chip nhận|Chips received
Thưởng quản lý|Manager bonus
Thưởng doanh số|Volume bonus
Chưa có khoản nào.|Nothing yet.
Đã nhận # chip vào ví.|# chips added to your wallet.
Còn # chip chờ nhận: hôm nay đã đủ mức, mai nhận tiếp.|# chips still waiting: today's limit is reached, claim the rest tomorrow.
Hãy đăng nhập ở sảnh (mục Tính năng) rồi mở lại trang này.|Log in from the lobby (Features section), then open this page again.
Trò mô phỏng bằng chip|A simulation game played with chips
không phải đầu tư thật|not a real investment
Đồ thị mô phỏng # phút|#-minute simulated chart
hiện tại #|now #
Chỉ số mô phỏng (để xem|Simulated index (for display only
không ảnh hưởng mức trả của gói):|does not affect package payouts):
Các gói|Packages
Đang tạm dừng bán.|Sales are paused.
Gói Mầm|Sprout pack
Gói Chồi|Shoot pack
Gói Cây|Tree pack
Giá # chip|Price # chips
# kỳ|# periods
mỗi kỳ # ngày|# day(s) per period
mỗi kỳ # giờ|# hour(s) per period
mỗi kỳ # phút|# minute(s) per period
Trả # mỗi kỳ|Pays # per period
thêm # kỳ cuối|plus # in the last period
Tổng nhận #|Total payout #
Chưa có gói nào đang mở.|No packages are open.
Hợp đồng của bạn|Your contracts
Nhận # chip đến hạn|Claim # chips due
Gói|Package
Đã nộp|Paid in
Kỳ đã nhận|Periods received
Đã nhận / tổng|Received / total
Kỳ tới|Next period
chờ nhận|ready to claim
xong|done
Bạn chưa đăng ký gói nào.|You have not signed up for any package.
Không hủy giữa chừng được.|It cannot be cancelled midway.
Đăng ký @ giá @ chip?|Sign up for @ at @ chips?
Đã đăng ký @.|Signed up for @.
Gói này đang tạm dừng.|This package is paused.
Gói đã hết suất, hãy quay lại sau.|This package is sold out, please come back later.
Chưa tới hạn trả.|No payment is due yet.
Chưa có hoa hồng để nhận.|There is no commission to claim.
Hoa hồng của tài khoản này đang bị khóa.|Commission on this account is locked.
Mã giới thiệu không đúng.|Wrong referral code.
Kiểm tra lại, hoặc để trống ô này.|Check it, or leave this field empty.
Mỗi người giữ tối đa # hợp đồng @ cùng lúc.|Each player can hold at most # @ contracts at a time.
Mã giới thiệu và hoa hồng|Referral code and commission
Mã giới thiệu không đúng. Kiểm tra lại, hoặc để trống ô này.|That referral code is not valid. Check it, or leave the box empty.
Hoa hồng là chip trong trò chơi: không bán, không đổi ra tiền, không đổi quà.|Commission is in-game chips: not for sale, not exchangeable for money or prizes.
Mã giới thiệu của bạn|Your referral code
Sao chép mã|Copy code
Sao chép đường dẫn mời|Copy invite link
Đã sao chép|Copied
Không sao chép được, hãy bôi đen để chép|Could not copy, select the text instead
Tổng hoa hồng|Total commission
Cấp của bạn|Your rank
Người bạn giới thiệu|People you invited
Trạng thái|Status
Hoa hồng bạn nhận|Your commission
Chưa được tính vì cùng địa chỉ mạng|Not counted: same network address
Hoạt động|Active
Chưa hoạt động|Not active yet
Hoa hồng theo nguồn|Commission by source
Nguồn|Source
Từ F#|From F#
Tổng cộng|Grand total
Đội của bạn trong # ngày|Your team, last # days
Tầng #|Level #
Các cấp bậc|All ranks
Bạn đang ở cấp này|This is your rank
Bạn đã qua cấp này|You have passed this rank
Còn thiếu # F# hoạt động|# more active F# needed
Còn thiếu # doanh số nhóm|# more team volume needed
Đã đủ điều kiện|Requirements met
Điều kiện|Requirements
Từ # F# hoạt động|At least # active F#
Doanh số nhóm từ #|Team volume of at least #
Không cần điều kiện|No requirements
Quyền lợi|Benefits
Hoa hồng trên cược|Commission on bets
Hoa hồng trên chip quà|Commission on gift chips
Không có hoa hồng trên cược|No commission on bets
Thưởng quản lý #% hoa hồng của F#|Manager bonus: #% of your F# commission
F# hoạt động là F# cược hợp lệ từ # chip trong # ngày.|An active F# is an F# with at least # chips of valid bets in # days.
Lên cấp ngay khi đủ. Không còn đủ thì được giữ # ngày rồi xuống một bậc.|You rank up as soon as you qualify. If you stop qualifying you keep the rank for # days, then drop one step.
Thưởng doanh số F# trong tháng, cấp nào cũng được|Monthly F# sales bonus, for every rank
Đạt # thưởng # chip|Reach # for # chips
Chưa có mốc thưởng.|No bonus steps yet.
Doanh số F# tháng này|F# volume this month
Còn # nữa đến mốc kế tiếp|# more to the next step
Chỉ lấy mốc cao nhất đạt được, không cộng dồn.|Only the highest step reached counts; steps do not add up.
Tối đa # chip mỗi ngày cho mỗi người.|At most # chips per person per day.
Cả hệ thống tối đa # chip mỗi ngày.|At most # chips per day across the whole system.
Vượt trần thì phần dư có thể không được trả.|Anything above a cap may not be paid.
Mỗi khoản làm tròn xuống đến chip nguyên.|Each item is rounded down to whole chips.
Chỉ tính cược ở bàn do máy chủ rút kết quả và chip quà sự kiện.|Only bets at server-drawn tables and event gift chips count.
Chip quà|Gift chips
Hãy đăng nhập ở sảnh, mục Tính năng, rồi mở lại trang này.|Sign in from the lobby menu, then open this page again.
Trò mô phỏng bằng chip, không phải đầu tư thật, không đổi ra tiền.|A simulation with chips, not a real investment, never exchangeable for money.
Chỉ số mô phỏng (để xem, không ảnh hưởng mức trả của gói)|Simulated index (for display only, does not change plan payouts)
# kỳ, mỗi kỳ # ngày|# periods of # days each
# kỳ, mỗi kỳ # giờ|# periods of # hours each
# kỳ, mỗi kỳ # phút|# periods of # minutes each
Trả # mỗi kỳ, thêm # kỳ cuối|Pays # per period, plus # in the last one
Đại lý và mã khuyến mãi|Agents and promo codes
Đại lý và mã khuyến mãi ›|Agents and promo codes ›
‹ Giới thiệu bạn bè|‹ Invite friends
Mọi con số là chip trong trò chơi: không bán, không đổi ra tiền.|All numbers are in-game chips: not for sale, not exchangeable for money.
Mã dành cho bạn|Codes for you
Mã|Code
Bộ|Set
Hạn|Expires
Chưa có mã nào.|No codes yet.
Đổi mã ở sảnh, mục Sự kiện, ô nhập mã.|Redeem codes in the lobby, under Events, in the code box.
Tài khoản này chưa phải đại lý. Lên cấp giới thiệu hoặc được quản trị chỉ định thì mục đại lý sẽ mở.|This account is not an agent yet. The agent section opens when you rank up or an admin appoints you.
Quản trị đang khóa quyền tạo mã của bạn.|An admin has locked your right to create codes.
Bộ mã được dùng|Code sets you can use
Chưa có bộ nào dành cho bạn.|No sets for you yet.
Mỗi lượt đổi được # chip|Each use gives # chips
Mỗi lượt đổi được # điểm|Each use gives # points
Mỗi lượt đổi được # lượt quay|Each use gives # spins
Bạn đã tạo # trên # mã. Còn tạo được # mã.|You created # of # codes. You can create # more.
Chỉ người trong nhánh của bạn đổi được.|Only people in your branch can redeem these.
Số mã|Codes
Lượt mỗi mã|Uses per code
Riêng cho (tên)|Only for (name)
Tạo mã|Create codes
Đã tạo # mã.|# codes created.
Mã bạn đã tạo|Your codes
Đã đổi|Used
Riêng cho|Only for
Quản trị đã khóa|Locked by admin
Khóa mã|Lock code
Mở khóa mã|Unlock code
Chưa tạo mã nào.|You have not created any codes.
Đã lưu.|Saved.
Doanh thu nhánh|Branch revenue
Đến|To
Đang xem nhánh của|Viewing the branch of
Về nhánh của tôi|Back to my branch
Người trong nhánh|People in branch
Chip đã dùng|Chips used
Chip thu về|Chips kept
Hoa hồng trong kỳ|Commission in period
Chip phát qua mã|Chips given by codes
Chip đã dùng là tổng chip đặt cược. Chip thu về là chip đã dùng trừ chip trả thưởng, có thể âm.|Chips used is the total wagered. Chips kept is chips used minus chips paid out, and can be negative.
Ván chơi một mình do trình duyệt báo lên, chỉ để tham khảo.|Solo rounds are reported by the browser and are for reference only.
Tầng|Level
Số người|People
Người được giới thiệu trực tiếp|People you invited directly
Đại lý cấp con|Sub-agents
Theo thời gian|Over time
Thời gian|Period
Chip đã dùng trong kỳ|Chips used in period
Chip đã dùng từ trước tới nay|Chips used all time
Cả nhánh trong kỳ|Whole branch in period
Xem nhánh|View branch
Chưa có ai.|Nobody yet.
Chưa có ván nào trong khoảng này.|No rounds in this period.
Bạn đã dùng hết lượt của bộ mã này.|You have used up your uses for this code set.
Tài khoản này chưa phải đại lý.|This account is not an agent.
Người này không thuộc nhánh của bạn.|This person is not in your branch.
Lô Tô|Loto
Chọn mức rồi dò số|Pick a bet, then draw
Đổi tờ|New card
Bi #/#|Ball #/#
Dò nhanh|Fast draw
Dò số|Draw
Đang kêu số|Calling numbers
Kinh ở bi thứ #!|Line complete on ball #!
Chưa kinh.|No line.
Kinh trước bi #|Line before ball #
Tờ có # hàng, mỗi hàng # số.|A card has # rows of # numbers each.
Mỗi ván rút tối đa # bi trong # số, hàng nào đủ # số trước là Kinh.|Up to # of # balls are drawn each round; the first row with all # numbers wins.
Kinh càng sớm hệ số càng cao; tờ nào cũng có cơ hội như nhau.|The earlier the line, the higher the multiplier; every card has the same chance.
Các bi đã ra|Balls drawn
Đua Thú|Beast Race
Báo Đốm|Spotted Leopard
Ngựa Ô|Black Horse
Sói Xám|Grey Wolf
Hươu Sừng|Antlered Stag
Hổ Vằn|Striped Tiger
Bò Tót|Fighting Bull
Đặt thêm hoặc bấm Đua|Add more or tap Race
Đua (#)|Race (#)
Đua nhanh|Quick race
Đang đua|Racing
Đường đua|Race track
Về nhất|Winner
Sáu con đua, chọn con về nhất; đặt được nhiều con.|Six beasts race; pick the winner, and you may back several.
Hệ số là số chip nhận lại khi con đó về nhất, gồm cả tiền đặt.|The multiplier is the chips returned when that beast wins, stake included.
Thứ hạng được chốt lúc bấm Đua, đường đua chỉ diễn lại.|The finishing order is fixed when you tap Race; the track only replays it.
Tổng trả về lý thuyết từ #% đến #% tùy con.|Theoretical total return ranges from #% to #% depending on the beast.
Ván của tôi: biên lai, tự kiểm, giới hạn chơi|My rounds: receipts, self-check, play limits
Ảnh đại diện|Avatar
Đổi ảnh đại diện|Change avatar
Chọn là đổi ngay. Người khác thấy ảnh này ở bảng xếp hạng.|Your pick applies right away. Others see this picture on the leaderboard.
Trâu|Buffalo
Mèo|Cat
Chó|Dog
Thỏ|Rabbit
Heo|Pig
Gà trống|Rooster
Vịt đội nón|Duck in a hat
Ếch|Frog
Voi|Elephant
Khỉ|Monkey
Cú mèo|Owl
Rùa|Turtle
Máy nghĩ nước bị gián đoạn. Ván vẫn giữ nguyên, thử lại sau vài giây.|The bots were interrupted. Your round is safe, try again in a few seconds.
Đang có quá nhiều ván cùng lúc. Đợi vài giây rồi thử lại.|Too many rounds at once. Wait a few seconds and try again.
Máy đang nghĩ nước, đợi một chút.|The bots are thinking, please wait.
Máy chủ đang tắt.|The server is shutting down.
Không cần mã trong hình nữa. Bấm Tạo tài khoản nhé.|The picture code is no longer needed. Press Create account.
Đổi xong, các máy khác sẽ bị đăng xuất và mã khôi phục cũ hết hiệu lực.|After the change, other devices are signed out and the old recovery code stops working.
Đã đổi mật khẩu nên mã khôi phục cũ hết hiệu lực. Bấm Tạo mã khôi phục để lấy mã mới.|Your password changed, so the old recovery code no longer works. Press Create recovery code to get a new one.
Máy|Bot
Máy #|Bot #
Máy # +#|Bot # +#
Mẻ Lưới Đầy dùng pháo lưới hải quân|Full Net uses the navy net cannon
bắn bọc lưới chì|fires lead net pods
kỹ năng Sonar|skills: Sonar
Lưới vét|Trawl net
Đèn dụ|Lure lamp
Long Cung dùng long pháo hoàng kim|Dragon Palace uses the golden dragon cannon
bắn long châu và đinh ba|fires dragon pearls and tridents
kỹ năng Trấn Hải|skills: Sea Seal
Lôi Long|Thunder Dragon
Long Châu|Dragon Pearl
Biển Băng dùng pháo băng hàn|Frozen Sea uses the frost cannon
bắn lao băng|fires ice spears
kỹ năng Bão tuyết|skills: Blizzard
Mưa băng|Ice rain
Hố băng|Ice hole
Sông Nước Miền Tây dùng súng lao sông nước|Western Rivers uses the river harpoon gun
bắn lao móc có dây|fires roped harpoons
kỹ năng Nước ròng|skills: Ebb tide
Quăng chài|Cast net
Rải cám|Scatter bait
Vực Sâu dùng pháo plasma vực thẳm|The Abyss uses the abyssal plasma cannon
bắn tia plasma|fires plasma beams
kỹ năng Xung EMP|skills: EMP pulse
Tia diệt|Death ray
Hố xoáy|Vortex
Pháo lưới hải quân|Navy net cannon
Long pháo hoàng kim|Golden dragon cannon
Pháo băng hàn|Frost cannon
Súng lao sông nước|River harpoon gun
Pháo plasma vực thẳm|Abyssal plasma cannon
bắn bọc lưới chì.|fires lead net pods.
Mỗi viên chỉ tính một con, hiệu ứng lan rộng chỉ là hình.|Each shot counts for one fish only; area effects are visual.
Chạm hoặc giữ để bắn; phím mũi tên xoay súng, phím cách để bắn|Tap or hold to shoot; arrow keys turn the gun, space fires
Kéo dải lưới tới luồng cá rồi thả tay|Drag the net strip onto a shoal and release
Sét đánh các cá hệ số cao nhất đang hiện.|Lightning strikes the highest-value fish on screen.
Chạm màn để giáng sét|Tap the screen to strike
Kéo vùng mưa băng tới đàn cá rồi thả tay|Drag the ice rain onto a shoal and release
Kéo miệng chài tới đàn cá rồi thả tay|Drag the net mouth onto a shoal and release
Kéo để ngắm tia từ nòng súng rồi thả tay|Drag to aim the beam from the muzzle and release
Vùng đánh chưa có cá, không tốn chip|No fish in that area; no chips spent
một dải lưới quét ngang cả màn.|a net strip sweeps across the screen.
sét đánh các con hệ số cao nhất đang hiện.|lightning strikes the highest-value fish on screen.
mưa lao băng trong một vòng tròn.|a rain of ice spears inside a circle.
quăng chài chụp một vòng rộng.|a cast net covers a wide circle.
tia plasma xuyên thẳng từ nòng súng.|a plasma beam pierces straight from the muzzle.
thả đèn gọi thêm đàn cá và dụ cá tụ quanh đèn|drops a lamp that calls more fish and draws them around it
hút cá đang bơi về một chỗ (trừ con rồng dài)|pulls swimming fish to one spot (except the long dragon)
phá hố băng cho đàn cá ùa lên|breaks an ice hole so fish rush up
rải cám gọi thêm đàn cá|scatters bait to call more fish
Bấm nút|Press the button
kéo tới chỗ muốn rồi thả tay.|drag to the spot and release.
Bấm nút rồi chạm màn.|Press the button, then tap the screen.
Mỗi con trúng tính là một viên cùng mức đạn|Each fish hit counts as one shot at the same stake
tối đa # con; số chip trừ hiện trên màn trước khi thả.|up to # fish; the chip cost shows before you release.
Hồi # giây.|# second cooldown.
cá đứng yên # giây|fish freeze for # seconds
cá bơi chậm lại # giây|fish slow down for # seconds
hồi # giây.|# second cooldown.
Kỹ năng không đổi tỉ lệ bắt|Skills do not change the catch chance
mỗi viên trúng cá luôn trả về lý thuyết #%.|the theoretical return per hit is always #%.
mỗi viên trúng cá luôn trả về lý thuyết từ #% đến #% tùy loài.|the theoretical return per hit is always #% to #% depending on species.
Tỉ lệ bắt mỗi viên trúng của từng loài ghi dưới tên loài ở trên; bắt được thì nhận mức đạn nhân hệ số.|Each species' catch chance per hit is shown under its name above; a catch pays the shot times its multiplier.
Trả về lý thuyết trên mỗi viên trúng cá từ #% đến #% tùy loài|Theoretical return per hit is #% to #% depending on species
Trả về lý thuyết trên mỗi viên trúng cá #%|Theoretical return per hit is #%
không phụ thuộc người chơi hay các viên trước.|regardless of the player or earlier shots.
# viên|# shots
bắn #|fired #
bắt #%|catch #%
Thắng|Win
Bánh xe # ô|Wheel with # slices
Đặt nhịp #|Bet beat #
Kết quả|Result
Các bước của ván|Round steps
Mỗi ván|Per round
Mỗi thẻ|Per card
giữ tối ưu|with optimal holds
GIỮ|HOLD
Hệ số theo từng lần nổ liên tiếp|Multiplier for each cascade in a row
sau đó giữ x#.|then stays at x#.
Mức Dễ|Easy level
Mức Vừa|Medium level
Mức Khó|Hard level
Mức Cực khó|Extreme level
mỗi tầng # ô|# tiles per floor
# ô bẫy.|# trap tiles.
MINH HỌA|ILLUSTRATION
Cảnh dựng sẵn|Staged scene
không phải kết quả thật|not a real result
Chưa lưu được|Not saved yet
Mất kết nối.|Connection lost.
Nếu ván đã được tính|If the round was counted
số chip sẽ tự cập nhật khi có mạng lại.|your chips will update when you are back online.
Xóa hẳn tài khoản này?|Permanently delete this account?
Không lấy lại được.|It cannot be restored.
Còn ván đang dở|A round is still in progress
chơi nốt đã.|finish it first.
Cửa hoặc mức đặt không hợp lệ.|Invalid bet spot or stake.
Nước đi không hợp lệ.|Invalid move.
Tỉ lệ trả vừa đổi.|The payout rate has just changed.
Mức phế vừa đổi.|The rake has just changed.
Đóng trò rồi mở lại để xem mức mới.|Close and reopen the game to see the new values.
Cập bến lúc này nhận ít hơn tiền đặt.|You would now get back less than your stake.
Cập bến lúc này nhận đúng bằng tiền đặt.|You would now get back exactly your stake.
Cập bến trước sóng # thì không lãi.|Docking before wave # makes no profit.
Trả về lý thuyết #% trên mỗi viên trúng cá, không phụ thuộc các viên trước.|The theoretical return is #% per hit, whatever came before.
không phụ thuộc các viên trước.|whatever came before.
Số chip sai|Wrong chip amount
Nổ hũ vừa đổi.|The jackpot settings have just changed.
đóng trò rồi mở lại.|close and reopen the game.
Đóng trò rồi mở lại.|Close and reopen the game.
Loạt đạn không hợp lệ.|Invalid volley.
Giá pháo vừa đổi.|The cannon price has just changed.
Thiếu mã ván.|Missing round ID.
Trò này chưa chạy ở máy chủ.|This game does not run on the server yet.
Mã trong hình đã hết hạn.|The picture code has expired.
Nhập mã mới nhé.|Please enter the new code.
Mã trong hình chưa đúng.|The picture code is wrong.
Số điện thoại chưa đúng.|The phone number is not valid.
Nhập số di động Việt Nam|Enter a Vietnamese mobile number
ví dụ # # #.|for example # # #.
Mỗi người giữ tối đa # hợp đồng # cùng lúc.|Each person can hold at most # # contracts at once.
Không có gói này.|No such package.
Không tự giới thiệu chính mình được.|You cannot refer yourself.
Không có bộ mã này.|No such code set.
Hạn mã không hợp lệ hoặc dài hơn hạn của bộ.|The code expiry is invalid or later than the set's expiry.
Bộ này chỉ còn # mã.|This set has only # codes left.
Ngày bắt đầu phải trước ngày kết thúc.|The start date must be before the end date.
Chọn khoảng tối đa # năm.|Choose a range of at most # years.
Ngày không hợp lệ.|Invalid date.
Bạn không được tạo mã trong bộ này.|You cannot create codes in this set.
Bạn còn tạo được # mã trong bộ này.|You can still create # codes in this set.
Bạn không có mã này.|You do not own this code.
Quản trị đã khóa mã này.|An admin has locked this code.
Không có mã này.|No such code.
Số mã là số nguyên từ # đến #.|The number of codes must be a whole number from # to #.
Số lượt mỗi mã là số nguyên từ # đến #.|Uses per code must be a whole number from # to #.
Không thấy tài khoản này.|This account was not found.
Không có bàn này|No such table
Bạn đang mở quá nhiều bàn Live.|You have too many Live tables open.
Bàn Live đang đầy|The Live table is full
thử lại sau.|try again later.
Bạn vừa đổi tài khoản ở tab khác.|You switched accounts in another tab.
Số chip không hợp lệ.|Invalid chip amount.
Thiếu mã lệnh.|Missing command ID.
Đóng bàn rồi mở lại|Close and reopen the table
hoặc đợi ván sau.|or wait for the next round.
Cửa hoặc số chip không hợp lệ.|Invalid bet spot or chip amount.
Đặt quá nhiều lần trong một ván.|Too many bets in one round.
Mỗi ván đặt tối đa # chip.|The maximum bet per round is # chips.
Ví chỉ còn # chip.|Your wallet only has # chips.
Ví ở bàn đã quá lớn.|The table wallet is too large.
Khuyến mãi này không còn nữa|This promotion is no longer available
Máy chủ đang bận|The server is busy
đợi vài giây rồi thử lại.|wait a few seconds and try again.
Thử quá nhiều lần.|Too many attempts.
Đợi # phút rồi thử lại.|Wait # minutes and try again.
Không có người chơi này|No such player
Không có quyền|Not allowed
Đại lý|Agents
Súng và đạn|Guns and ammo
Liêng|Lieng
Úp|Fold
Theo gà|Call
Tố|Raise
Theo gà #|Call #
Tố #|Raise #
Gà #|Pot #
Ba lá đấu ba máy|Three cards against three bots
Đến lượt bạn: úp, theo hay tố|Your turn: fold, call or raise
Bạn úp bài|You fold
Máy thắng ván|A bot wins the hand
Bạn thắng ván|You win the hand
Sáp|Three of a kind
Ảnh|Face cards
Bạn và ba máy mỗi bên ba lá. Đặt gà một mức, xem bài rồi chọn úp, theo (thêm # mức) hoặc tố (thêm # mức).|You and three bots get three cards each. Ante one bet, look at your cards, then fold, call (add # bet) or raise (add # bets).
Sáp (ba lá cùng số) lớn nhất, rồi Liêng (ba lá liên tiếp, Q K A lớn nhất, A # # nhỏ nhất), rồi Ảnh (ba lá J, Q, K), cuối cùng tính điểm hàng đơn vị.|Three of a kind is highest, then Lieng (three in a row, Q K A highest, A # # lowest), then three face cards (J, Q, K), otherwise the last digit of the total points.
Bằng nhau thì so lá to nhất, rồi chất: cơ, rô, chuồn, bích.|Ties go to the highest card, then suit: hearts, diamonds, clubs, spades.
Máy theo thì góp bằng bạn, máy úp mất phần gà. Máy chỉ nhìn bài của nó và nước của bạn.|A bot that calls puts in as much as you; a bot that folds loses its ante. Bots only see their own cards and your move.
Người thắng nhận #% cả gà, làm tròn xuống.|The winner gets #% of the pot, rounded down.
Chip/giây|Chips/sec
Không tạo được mã riêng cho người này: không thuộc nhánh của bạn hoặc không đủ điều kiện nhận mã.|Can't create a personal code for this person: they are not in your branch or not eligible for codes.
Người này đang tự khóa đặt cược, không gán mã khuyến mãi riêng được.|This person has self-excluded from betting, so a personal promo code can't be assigned.
Kết quả trước không ảnh hưởng ván sau|Past results do not affect the next round
Mỗi ván bốc ngẫu nhiên, không theo ván trước.|Every round is random and does not follow the last one.
Dòng trúng cần từ # hình giống nhau, liền từ cột #.|A winning line needs # or more matching symbols in a row from reel #.
Đủ # hình giống nhau ở ô bất kỳ là trúng.|# matching symbols anywhere win.
Hình trúng nổ, hình trên rơi xuống, hình mới bù vào.|Winning symbols burst, those above fall, new ones fill in.
Trúng nối tiếp: hệ số x#, x#, x#, x#, rồi giữ x#.|Wins in a row: multiplier x#, x#, x#, x#, then stays at x#.
Hình giống nhau ở cột #, # và # là trúng.|Matching symbols on reels #, # and # win.
Huy hiệu x# tính là # ô, x# tính là # ô.|An x# badge counts as # cells, x# as # cells.
Cục vàng không tính dòng; đủ # cục thì vào Giữ Vàng.|Nuggets do not pay on lines; # of them start Hold the Gold.
Rồng phủ kín cột và thay mọi hình trừ Ngọc rồng.|The dragon fills its reel and stands in for anything but the pearl.
Kẹo sao không tính hình trúng, chỉ cộng vào hệ số.|Star candies are not winning symbols; they only add to the multiplier.
Khi có trúng, chip nhân với tổng số trên Kẹo sao.|On a win, chips are multiplied by the sum of the star candy numbers.
Ví đã quá lớn.|Your wallet is too large.
Mỗi ván Liêng đặt tối đa # chip, mà tố là # lần mức, nên mức cao nhất là # chip.|Lieng allows at most # chips per round and a raise costs # times the bet, so the highest bet is # chips.
Liêng cần ít nhất # lần mức để còn theo được: # chip.|Lieng needs at least # times the bet so you can still call: # chips.
Chọn mức nhỏ hơn.|Choose a smaller bet.
Phải có ít nhất # lần mức mới chia bài, để còn theo được. Mức cao nhất # chip.|You need at least # times the bet to deal, so you can still call. The highest bet is # chips.
Trò này cần # lần mức mới chơi tiếp được.|This game needs # times the bet to play on.
Còn cược chưa mở thì chip ở lại bàn, lấy về bằng nút Mang về ví ở sảnh.|If a bet is still open, your chips stay at the table. Get them back with the Move to wallet button in the lobby.
Người thắng nhận #% tổng cược.|The winner receives #% of the pot.
Nổ hũ|Jackpot
Tài hoặc Xỉu|Big or Small
Mỗi con vật|Each animal
Mỗi đường|Per line
Mỗi viên trúng cá|Per shot that hits a fish
Còn # bậc thắng, mỗi bước|# winning ranks left, per step
Thu ở x#|Collect at x#
Nhịp #|Beat #
Nhịp #, viên đầu #, cửa Tài|Beat #, first die #, Big
dừng sau # sóng|stop after # waves
dừng ở tầng #|stop at floor #
dừng sau # ô|stop after # tiles
Số đơn|Single number
Tá và Cột|Dozens and Columns
Chọn # số|Pick # numbers
Mất kết nối, đang thử lại…|Connection lost, retrying…
Đã có mạng lại.|You are back online.
Ván vừa rồi đã được tính.|Your last round was counted.
Máy chủ chưa nhận lệnh vừa rồi.|The server did not receive your last action.
Ván đang dở vẫn còn, bạn chơi tiếp được.|Your unfinished round is still there, you can keep playing.
Số chip đã khớp với máy chủ.|Your chips now match the server.
Danh sách mã đang tạm ẩn trong thời gian bạn tự khóa đặt cược và sẽ hiện lại khi hết khóa. Mã không bị hủy, hạn dùng giữ nguyên.|Your code list is hidden while you are self-excluded from betting and will reappear when the exclusion ends. Codes are not cancelled, and their expiry dates stay the same.
Nổ hũ: mỗi ván chơi xong có cơ hội #/# nhận thêm # lần số chip đã đặt trong ván đó.|Jackpot: each finished round has a #/# chance to receive an extra # times the chips bet in that round.
Nổ hũ: mỗi mẻ lưới chơi xong có cơ hội #/# nhận thêm # lần số chip đã đặt trong mẻ đó.|Jackpot: each finished net haul has a #/# chance to receive an extra # times the chips bet in that haul.
Máy rút ngẫu nhiên sau kết quả, như nhau cho mọi người.|It is drawn at random after the result, the same for everyone.
Tính cả hũ, tỉ lệ trả về lý thuyết khoảng #%.|With the jackpot, the theoretical return is about #%.
Tính cả hũ, tỉ lệ trả về lý thuyết từ #% đến #%.|With the jackpot, the theoretical return is from #% to #%.
Tính cả hũ, tỉ lệ trả về lý thuyết ước tính khoảng #%.|With the jackpot, the estimated theoretical return is about #%.
Tính cả hũ, tỉ lệ trả về lý thuyết ước tính từ #% đến #%.|With the jackpot, the estimated theoretical return is from #% to #%.
Tỉ lệ trả về lý thuyết của trò này: khoảng #% (chưa tính hũ).|Theoretical return for this game: about #% (jackpot not included).
Tỉ lệ trả về lý thuyết của trò này: khoảng #% mỗi bước (chưa tính hũ).|Theoretical return for this game: about #% per step (jackpot not included).
Bạn đã tự khóa đặt cược tới #:#:# #/#/#, chưa mua gói mới được. Gói đang có vẫn chạy và nhận được.|You have locked your own betting until #:#:# #/#/#, so you cannot buy a new package yet. Your current packages keep running and can still be claimed.
Đổi hình|New picture
Mã trong hình|Picture code
Mã gồm # chữ số|#-digit code
Xì bàng|Double Aces
Xì dách|Natural 21
Ngũ linh|Five-card hand
Thắng thường|Regular win
Quắc|Bust
Dằn|Stand
Đủ # điểm mới được dằn|You need # points to stand
Cùng bậc hoặc bằng điểm thì hoàn chip.|Same rank or same score: your bet is returned.
Xì bàng là hai lá A, xì dách là A với #, J, Q hoặc K, ngũ linh là # lá không quá #.|Double Aces is two aces, a Natural 21 is an ace with #, J, Q or K, a five-card hand is # cards not over #.
Hai lá đầu, bạn hoặc nhà cái có xì dách hay xì bàng thì ván xong ngay, không được rút thêm.|If either you or the dealer has Double Aces or a Natural 21 in the first two cards, the round ends at once and you cannot draw.
Xếp từ lớn xuống: xì bàng, xì dách, ngũ linh, rồi tới điểm.|Highest first: Double Aces, Natural 21, five-card hand, then points.
A tính #, # hoặc #.|An ace counts as #, # or #.
Đủ # điểm mới được dằn, nhà cái dằn từ #.|You need # points to stand; the dealer stands from #.
Đang có nhiều người cùng vào. Đợi vài giây rồi thử lại.|Many people are joining right now. Wait a few seconds and try again.
Đang có nhiều người cùng vào. Bạn đang trong hàng chờ, đừng đóng trang.|Many people are joining right now. You are in the queue, please keep this page open.
Nước ròng|Ebb tide
Trấn Hải|Sea Seal
Bão tuyết|Blizzard
Giảm súng|Lower cannon
Tăng súng|Raise cannon
Người chia là hình minh họa, kết quả do máy chủ rút sau khi khóa cược|The dealer is an illustration; the server draws the result after bets close
Chip ở bàn, bấm để mang thêm hoặc mang về|Chips at the table, tap to add or take back
Người chia, hình minh họa|Dealer, illustration
Kết quả các ván gần đây, mới nhất ở cuối|Recent results, newest last
A nhỏ nhất, K lớn nhất.|A is lowest, K is highest.
Hòa thì cửa Rồng, Hổ được hoàn một nửa.|On a tie, Dragon and Tiger bets get half back.
Rồng, Hổ ăn #:#, Hòa ăn #:#.|Dragon and Tiger pay #:#, Tie pays #:#.
Con ăn #:#, Cái ăn #:# làm tròn xuống, Hòa ăn #:#.|Player pays #:#, Banker pays #:# rounded down, Tie pays #:#.
Kết quả do máy chủ rút ngẫu nhiên sau khi khóa cược.|The server draws the result at random after bets close.
Người chia là hình minh họa, không phải quay trực tiếp.|The dealer is an illustration, not a live video.
Chip chỉ để chơi.|Chips are for play only.
Số x là tổng chip nhận lại, đã gồm chip đặt.|The x number is the chips returned, bet included.
Đặt #|Bet #
Chờ|Wait
Kim chỉ ô x#|The pointer lands on x#
Nổ hũ: mỗi ván bạn có đặt có cơ hội #/# nhận thêm # lần số chip đã đặt.|Jackpot: each round you bet on has a #/# chance of # times your bet on top.
Máy chủ rút sau kết quả, mỗi người một lượt.|The server draws after the result, one draw per player.
Trong đó nổ hũ # chip|Including a jackpot of # chips
Không tìm thấy|Not found
Thiếu khóa chống gửi trùng.|Missing duplicate-protection key.
# ngày|# days
Khóa này đã dùng cho lệnh khác, không áp dụng.|This key was already used for another request; nothing was applied.
# giờ|# hours
Có bản mới, tải lại trang|New version available, reload the page
Tải lại|Reload
Bạn đã đủ # tuổi chưa?|Are you # or older?
OmegaVI chỉ dành cho người từ # tuổi trở lên.|OmegaVI is only for people aged # and over.
Trả lời xong mới vào được sảnh.|Please answer before entering the lobby.
Tôi đã đủ # tuổi|I am # or older
Tôi chưa đủ # tuổi|I am under #
Hẹn gặp bạn khi đủ # tuổi|See you when you turn #
Cảm ơn bạn đã trả lời thật.|Thank you for answering honestly.
Sảnh chỉ mở cho người từ # tuổi trở lên nên bạn chưa vào được.|The lobby is only open to people aged # and over, so you cannot enter yet.
Tôi bấm nhầm, trả lời lại|I tapped the wrong button, answer again
Đây là bạn tự khai, không phải kiểm tuổi.|This is your own declaration, not an age check.
Câu trả lời chỉ lưu trên máy này, không gửi lên máy chủ.|Your answer is saved only on this device and is not sent to the server.
Chơi nhanh|Fast play
Tự chia|Auto deal
Tự thả|Auto drop
Số bi|Balls
Bắt đầu|Start
Dừng loạt|Stop run
Còn #/# ván|#/# rounds left
Loạt này:|This run:
Đã chơi #/# ván.|Played #/# rounds.
Mỗi lần đặt thêm tối đa # chip một cửa|Each tap can add at most # chips per spot
# - #tỷ chip|# - #B chips
Đang mở|Result
Lọc bàn|Filter tables
Xúc xắc, xóc đĩa|Dice and coins
Chơi gần đây|Recently played
Thử lại|Try again
Chưa có bàn nào.|No tables yet.
Bấm ★ trên ô bàn để thêm vào yêu thích.|Tap ★ on a table to add it to your favorites.
Bạn chưa vào bàn nào trên máy này.|You have not joined any table on this device.
Điều khoản sử dụng|Terms of use
Chính sách riêng tư|Privacy policy
Đã dừng: đủ số ván.|Stopped: all rounds played.
Đã dừng: không đủ chip.|Stopped: not enough chips.
Đã dừng: bạn bấm Dừng.|Stopped: you tapped Stop.
Đã dừng: trang đang ẩn.|Stopped: the page is hidden.
Đã dừng: mất mạng.|Stopped: you are offline.
Đã dừng: mất kết nối máy chủ.|Stopped: lost the server connection.
Đã dừng: mức đặt vừa đổi.|Stopped: the bet has changed.
Đã dừng: chạm mức lỗ đã chọn.|Stopped: loss limit reached.
Đã dừng: thắng lớn.|Stopped: big win.
Đã dừng: ván không đặt được.|Stopped: the bet was not accepted.
Mất kết nối|Connection lost
Cam kết vừa đổi. Đặt lại.|The commitment just changed. Place your bet again.
Dữ liệu gửi lên quá lớn|The data sent is too large
Sai tên máy chủ|Wrong server name
Không hỗ trợ|Not supported
Yêu cầu không đến từ trang này|The request did not come from this page
Cần gửi JSON|JSON is required
Mật khẩu từ # đến # ký tự.|Passwords are # to # characters.
Tên này dễ nhầm với nhân viên của trang.|This name could be mistaken for site staff.
Chọn tên khác.|Pick another name.
Mật khẩu này quá dễ đoán.|This password is too easy to guess.
Chọn câu dài hơn.|Choose a longer phrase.
Mật khẩu hiện tại không đúng.|The current password is wrong.
Mật khẩu mới phải khác mật khẩu cũ.|The new password must differ from the old one.
Tài khoản vừa thay đổi, thử lại.|The account just changed, try again.
Bản lưu sai|Invalid save data
Bản lưu sai ở mục @|Invalid save data in field @
Cần ít nhất # điểm|At least # points are needed
Không có món này|No such item
Khóa này đã dùng cho món khác.|This request key was already used for another item.
Món này đang tạm dừng.|This item is paused.
Bạn đã có món này rồi.|You already own this item.
Món này đã phát hết mức.|This item has been fully given out.
Bạn còn chip ở bàn Casino Live.|You still have chips at a Casino Live table.
Mang chip về ví rồi xóa.|Move the chips back to your wallet, then delete.
Ván đang dở vẫn chơi nốt được.|A round in progress can still be finished.
Quá nhiều hạt trong một ván.|Too many seeds in one round.
Đợi ván sau.|Wait for the next round.
Mậu Binh|Chinese Poker
Chi đầu|Front
Chi giữa|Middle
Chi cuối|Back
Ăn chi|Won
Thua|Lost
Mậu thầu|High card
Đôi|Pair
Binh lủng: chi giữa mạnh hơn chi cuối.|Foul: the middle hand beats the back hand.
Binh lủng: chi đầu mạnh hơn chi giữa.|Foul: the front hand beats the middle hand.
Đổi lại rồi mới chốt được|Swap cards to fix it before you lock in
Xếp xong thì bấm Chốt bài|Set your hands, then tap Lock in
Xếp gợi ý|Suggest
Chốt bài|Lock in
Ăn # chi|Win # hands
Bạn ăn # chi.|You win # hands.
Nhà cái ăn cả ba chi.|The dealer wins all three hands.
Bạn và nhà cái mỗi bên # lá, xếp thành chi đầu # lá, chi giữa # lá, chi cuối # lá.|You and the dealer get # cards each, set into a front hand of # cards, a middle hand of # cards and a back hand of # cards.
Chạm hai lá để đổi chỗ, hoặc kéo lá này thả lên lá kia.|Tap two cards to swap them, or drag one card onto another.
Chi cuối không được yếu hơn chi giữa, chi giữa không được yếu hơn chi đầu.|The back hand must not be weaker than the middle hand, and the middle hand must not be weaker than the front hand.
Xếp sai là binh lủng: trò báo ngay và không cho chốt.|A wrong order is a foul: the game tells you at once and will not let you lock in.
So từng chi với nhà cái, bằng nhau thì nhà cái ăn chi đó.|Each hand is compared with the dealer's; on a tie the dealer wins that hand.
Hệ số là số chip nhận lại, gồm cả tiền đặt, làm tròn xuống.|Multipliers are the total returned, stake included, rounded down.
Không ăn chi nào thì mất tiền đặt.|If you win no hand, you lose your bet.
Từ nhỏ tới lớn: mậu thầu, đôi, hai đôi, ba lá, sảnh, thùng, cù lũ, tứ quý, thùng phá sảnh.|From low to high: high card, pair, two pair, three of a kind, straight, flush, full house, four of a kind, straight flush.
Cùng loại thì so lá từ to xuống, không so chất.|Within the same type, cards are compared from the highest down; suits do not matter.
A # # # # là sảnh nhỏ nhất.|A # # # # is the lowest straight.
Không có thắng trắng.|There are no instant wins.
Nhà cái chỉ nhìn bài của nó và luôn xếp theo một luật cố định, giống hệt nút Xếp gợi ý: chấm điểm từng chi theo bảng có sẵn, lấy cách xếp có tổng điểm cao nhất.|The dealer only looks at its own cards and always sets them by one fixed rule, exactly like the Suggest button: score each hand from a set table and take the arrangement with the highest total.
Đo bằng máy: xếp theo gợi ý thu về khoảng #%, xếp giỏi nhất khoảng #% tổng đặt.|Measured by computer: following the suggestion returns about #%, the best possible play about #% of the total bet.
Sâm Lốc|Sam Loc
SÂM LỐC|SAM LOC
SÂM!|SAM!
Mười lá|Ten cards
Mỗi nhà # lá.|Each player gets # cards.
Không xét chất: cùng bậc thì không chặn được nhau.|Suits do not matter: a card of the same rank cannot beat another.
Bộ: rác, đôi, ba, tứ quý, sảnh từ # lá (không chứa #).|Sets: single, pair, triple, four of a kind, straight of # or more (no #s).
Không có đôi thông.|There are no pair runs.
Chặn bằng bộ cùng loại, cùng số lá, bậc cao hơn.|Beat a set with one of the same type and size but higher rank.
Người đi trước rút ngẫu nhiên mỗi ván.|The first player is drawn at random each round.
Chặt heo: tứ quý chặt # heo hoặc đôi heo.|Chopping: four of a kind beats # two or a pair of twos.
Chặt chỉ giành lượt, không phạt thêm chip.|A chop only takes the turn; there is no extra chip penalty.
Được về bằng heo, không phạt thối.|You may finish on a two with no penalty.
Tới trắng, thắng ngay: tứ quý heo, sảnh mười lá liền nhau, năm đôi.|Instant win: four twos, a straight of all ten cards, five pairs.
Về nhất nhận x# mức đặt, tính cả vốn.|First place gets x# the bet, stake included.
Thua thì mỗi lá bạn đã ra được hoàn #/# mức đặt.|If you lose, each card you played returns #/# of the bet.
Báo Sâm: trước lá đầu, bạn được hỏi trước, sau đó từng máy chỉ nhìn bài của mình mà quyết.|Calling Sam: before the first card you are asked first, then each bot decides by looking only at its own cards.
Người báo đi trước và phải ra hết bài mà không bị ai chặn.|The caller plays first and must play every card without being beaten once.
Chặn được một lần là ván kết thúc ngay, người chặn thắng và nhận như về nhất.|One beat ends the round at once; the blocker wins and is paid as first place.
Bạn báo Sâm trọn lọt thì nhận x# mức đặt.|If your Sam call goes through, you get x# the bet.
Báo hỏng mất cả mức đặt, không được hoàn.|If it fails, you lose the whole bet with nothing returned.
Đây là trò đối kháng có kỹ năng nên tỉ lệ trả về tùy cách đánh.|This is a game of skill against opponents, so the return depends on how you play.
Đo bằng máy chơi thử nhiều ván:|Measured by computer over many rounds:
Đánh đơn giản, chặn được là chặn: khoảng #%.|Simple play, beating whenever possible: about #%.
Đánh và báo Sâm như máy: khoảng #%.|Playing and calling Sam like the bots: about #%.
Người chơi giỏi nhất đo được: khoảng #%.|The strongest player measured: about #%.
Về nhất nhận # chip, báo Sâm trọn lọt # chip.|First place gets # chips, a successful Sam call # chips.
Thua thì mỗi lá đã ra được hoàn # chip.|If you lose, each card played returns # chips.
Báo Sâm|Call Sam
BÁO SÂM|SAM CALLED
Không báo|No call
Báo Sâm: đi trước, ra hết bài mà không ai chặn được thì nhận x#, bị chặn là thua.|Call Sam: play first, and if you play every card unbeaten you get x#; if you are beaten, you lose.
Không báo thì bạn vẫn đi trước.|If you do not call, you still play first.
Không báo thì @ đi trước.|If you do not call, @ plays first.
Xem bài rồi chọn: báo Sâm hay không?|Look at your cards, then choose: call Sam or not?
Các nhà khác xét báo Sâm…|The other players are deciding whether to call Sam…
Về nhất #|First place #
Hoàn # chip cho # lá bạn đã ra.|# chips returned for the # cards you played.
Bạn báo Sâm|You call Sam
Bạn không báo Sâm|You do not call Sam
Bạn báo Sâm thành công.|Your Sam call went through.
@ báo Sâm|@ calls Sam
@ không báo Sâm|@ does not call Sam
@ báo Sâm thành công|@'s Sam call went through
Bạn chặn được Sâm của @|You blocked @'s Sam
@ chặn được Sâm của bạn|@ blocked your Sam
@ chặn được Sâm của @|@ blocked @'s Sam
Chặt!|Chop!
Hoàn tác|Undo
Tìm bàn…|Search tables…
Tìm bàn theo tên|Search tables by name
Không có bàn nào khớp.|No matching tables.
Bỏ tìm và lọc|Clear search and filter
Lọc theo mức cược|Filter by bet level
Mọi mức cược|All bet levels
Mức # chip|# chip level
Lịch sử đoán|Guess history
Lá đầu|First card
Bảng hệ số|Multiplier table
Hệ số mỗi bước = # × # ÷ số bậc trúng, ít nhất x#.|Multiplier per step = # × # ÷ number of winning ranks, at least x#.
Các bước nhân dồn; số chip lấy về làm tròn xuống.|Steps multiply together; chips cashed out are rounded down.
Đoán cao từ lá|Higher guess from
Đoán thấp từ lá|Lower guess from
Bậc trúng|Winning ranks
Không đủ chip: cần #, bạn còn #.|Not enough chips: you need #, you have #.
Chọn mức đạn nhỏ hơn hoặc|Choose a smaller shot value or
Mức nhỏ nhất là # chip.|The smallest level is # chips.
Mức dừng phải là số nguyên, ví dụ # hoặc #|The stop value must be a whole number, e.g. # or #
Ván vừa rồi trả x# theo bảng lúc chia.|The last round paid x# under the table in force when dealt.
Bảng đang hiện áp dụng cho ván sau.|The table shown applies from the next round.
Nhập từ # đến # chip|Enter # to # chips
Đặt cao hơn thì người chơi giỏi có thể thu về từ #% trở lên.|Any higher and a skilled player could get back #% or more.
THẤP|LOW
CAO|HIGH
Bộ ba|Triple
Bộ ba # x#|Triple # x#
Lẻ đều thua|Odd all lose
vừa nhận|just received
Sảnh mười lá|Ten-card straight
tổng #|total #
Báo #|# left!
@ đang tính…|@ is thinking…
Về nhất x#, Sâm x#.|First place x#, Sam x#.
Đánh đơn giản, chặn được là chặn|Simple play: beat whenever you can
Đánh và báo Sâm như máy|Play and call Sam like the bots
Người chơi giỏi nhất đo được|Strongest player measured
Máy chủ gặp lỗi, thử lại sau|Server error, try again later
Sổ chip lệch, máy chủ đang ngừng nhận cược.|The chip ledger does not match; the server has stopped taking bets.
Mã giao dịch không hợp lệ.|Invalid transaction code.
Mã giao dịch đã dùng hoặc đã hủy.|This transaction code was already used or cancelled.
Không có lệnh đặt này.|There is no such bet order.
Lệnh đặt này đã hủy hoặc đã trả số khác.|This bet order was cancelled or paid a different amount.
Lệnh đặt này đã trả, không hủy được.|This bet order is already paid and cannot be cancelled.
Ngoài đời không có khoản đầu tư nào chắc chắn lời.|In real life no investment is guaranteed to profit.
Ai hứa như vậy thì nên coi là lừa đảo.|Treat anyone who promises that as a scammer.
Mỗi người giữ tối đa # hợp đồng Gói Mầm cùng lúc.|Each person may hold at most # Sprout Plan contracts at once.
Mỗi người giữ tối đa # hợp đồng Gói Chồi cùng lúc.|Each person may hold at most # Bud Plan contracts at once.
Mỗi người giữ tối đa # hợp đồng Gói Cây cùng lúc.|Each person may hold at most # Tree Plan contracts at once.
Bạn đã tự khóa đặt cược tới #:#:# #/#/#, chưa mua gói mới được.|You locked your own betting until #:#:# #/#/#, so you cannot buy a new plan yet.
Gói đang có vẫn chạy và nhận được.|Plans you already hold keep running and can still be collected.
Sổ cái|Ledger
Đây là trò chơi: chip trả về do máy chủ tạo ra theo bảng có sẵn, không có kinh doanh hay sinh lời nào đứng sau.|This is a game: the chips paid back are created by the server from a preset table. There is no business and no profit-making behind them.
Ngoài đời không có khoản đầu tư nào chắc chắn lời. Ai hứa như vậy thì nên coi là lừa đảo.|In real life, no investment is guaranteed to make a profit. Treat anyone who promises that as a scammer.
Nhiều hơn giá # chip chơi|Play chips above the price: #
Ít hơn giá # chip chơi|Play chips below the price: #
Bằng đúng giá gói|Exactly the package price
Hoa hồng chỉ là chip chơi, không đổi ra tiền.|Commission is only play chips and cannot be exchanged for money.
#tr|#M
+#tr|+#M
-#tr|-#M
#tỷ|#B
+#tỷ|+#B
-#tỷ|-#B
# chip|# chips
# - # chip|# - # chips
Ván trước|Last round
Rồng, Hổ nhận lại x#, Hòa x#.|Dragon and Tiger return x#, Tie x#.
Ra #, #, # con thì nhận lại x#, x#, x# tiền đặt.|#, # or # matches return x#, x# or x# your bet.
Ra #, #, # con|#, # or # matches
Đặt cược Tài #-#|Bet Big #-#
Đặt cược Xỉu #-#|Bet Small #-#
Kéo lưới: # viên, bắn #, thu # chip.|Hauled in: # shots, # spent, # chips won.
Bàn này dành riêng.|This table is private.
Xung EMP|EMP pulse
Lý do|Reason
`;
const NGU_DS = [['vi', 'Tiếng Việt'], ['en', 'English'], ['zhcn', '简体中文', 'zh-Hans'], ['zhtw', '繁體中文', 'zh-Hant'], ['hi', 'हिन्दी'], ['es', 'Español'], ['fr', 'Français'], ['ar', 'العربية'], ['bn', 'বাংলা'], ['pt', 'Português'],
  ['ru', 'Русский'], ['id', 'Bahasa Indonesia'], ['ja', '日本語'], ['de', 'Deutsch'], ['ko', '한국어'], ['th', 'ไทย'], ['nl', 'Nederlands'], ['pap', 'Papiamentu']]/*{DEV*/.concat([['km', 'ខ្មែរ'], ['lo', 'ລາວ']]).filter(x => ['vi', 'en', 'zhcn', 'zhtw', 'ja', 'ko', 'th', 'ru', 'km', 'lo'].includes(x[0]))/*LIVE:}*/;
// Ban DEV giu 8 ma tren cong 2 ma Khmer (km), Lao (lo; ban dich may, chua duoc nguoi ban ngu soat); goi LIVE (dong-goi.js) giu du 18 ma, bo ca khoi DEV.
// Chua chon (hoac ma la) thi tieng Viet
const NGU = (() => { try { const v = localStorage.getItem('omegavi_lang'); return NGU_DS.some(x => x[0] === v) ? v : 'vi'; } catch { return 'vi'; } })();
const DAU = /[À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ]/, SO = /\d+(?:[.,]\d+)*/g;
const enSo = n => n.replace(/[.,]/g, (c, i) => /^\d{3}(?!\d)/.test(n.slice(i + 1)) && c === '.' ? ',' : '.');
const GIU_SO = /^(es|fr|pt|ru|id|de|nl|pap)$/, soNgu = n => GIU_SO.test(NGU) ? n : enSo(n), daDich = new Set(); // cac thu tieng nay viet so nhu tieng Viet: 1.250 va 1,95
const enMap = new Map(EN_TU.trim().split('\n').map(l => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; }));
const enBai = s => s.replace(/^đôi thông/, 'pair run').replace(/^đôi (.+)/, 'pair of $1').replace(/^ba con (.+)/, 'three $1').replace(/^tứ quý/, 'four').replace(/^sảnh/, 'straight').replace(/^(\d+) đôi thông.*/, 'run of $1 pairs');
const EN_MAU = [
/*{DEV*/  [/^Hắc Long$/, () => 'Black Dragon'], [/^Hắc Long xuất hiện!$/, () => 'The black dragon is here!'], // thay Rong bien tren DEV
  [/^👁 Quản trị đang xem$/, () => '👁 An admin is watching'], // dev/quansat.js
/*LIVE:}*/  // Cot quay: "9 Thỏ ngọc", "Ủng da 2 cách" (ten hinh da co trong tu dien)
  [/^(\d+) (\D+)$/, (_, n, a) => enMap.has(a) ? `${n} × ${enMap.get(a)}` : null],
  [/^(\D+) (\d+) cách$/, (_, a, n) => enMap.has(a) ? `${enMap.get(a)}: ${n} ${n === '1' ? 'way' : 'ways'}` : null],
  [/^(\D+) (\d+) cột × ([\d.,]+)(\.?)$/, (_, a, n, m, c) => enMap.has(a) ? `${enMap.get(a)}: ${n} ${n === '1' ? 'reel' : 'reels'} × ${enSo(m)}${c}` : null],
  [/^N(\d)$/, (_, a) => 'D' + a],
  [/^(Rồng|Hổ) ([AJQK])$/, (_, a, b) => `${enDich(a)} ${b}`],
  [/^Yêu thích (.+)$/, (_, a) => `Favorite ${enDich(a)}`],
  [/^Đến (\d\d)-(\d\d)-(\d{4})$/, (_, d, m, y) => `Until ${y}-${m}-${d}`],
  [/^Bản lưu sai ở mục (\S+)$/, (_, a) => `Invalid save data in field ${a}`],
  [/^Không thấy người chơi (.+)\.$/, (_, a) => `Player ${a} not found.`],
  [/^Chào (.+)$/, (_, a) => `Hello ${a}`],
  [/^Đăng ký (.+) giá ([\d.]+) chip\?$/, (_, g, n) => `Sign up for ${enDich(g)} at ${enSo(n)} chips?`],
  [/^Đã đăng ký (.+?)\.$/, (_, g) => `Signed up for ${enDich(g)}.`],
  [/^Tới lượt (.+)$/, (_, a) => `${enDich(a)}'s turn`],
  [/^Không báo thì (.+) đi trước\.?$/, (_, a) => `If you do not call, ${enDich(a)} plays first.`],
  [/^Bạn chặn được Sâm của (.+?)(\.?)$/, (_, a, c) => `You blocked ${enDich(a)}'s Sam${c}`],
  [/^(.+) chặn được Sâm của (.+?)(\.?)$/, (_, a, b, c) => `${enDich(a)} blocked ${b === 'bạn' ? 'your' : enDich(b) + "'s"} Sam${c}`],
  [/^(.+?) (không )?báo Sâm( thành công)?(\.?)$/, (_, a, k, t, c) => t ? `${enDich(a)}'s Sam call went through${c}` : `${enDich(a)} ${k ? 'does not call' : 'calls'} Sam${c}`],
  [/^Không chặn được (.+)$/, (_, a) => `This does not beat ${enBai(a)}`],
  [/^Đánh (.+)$/, (_, a) => `Play ${enBai(a)}`],
  [/^(Bạn|Tuyết Lan|Tám Nghĩa|Hai Thành|Cáo Lém|Bảy Phong|Út Diễm|Năm Khôi)( |: )((?:(?!\. ).)+)$/, (_, ai, noi, v) => {
    const ban = ai === 'Bạn', t = enDich(ai), s = ban ? '' : 's';
    if (noi === ': ') { const x = enTra(v) ?? enBai(v); return DAU.test(x) ? null : `${t}: ${x}`; } // null: enDich tach o dau ': ' va dich tung ve
    if (/^bỏ lượt/.test(v)) return `${t} pass${ban ? '' : 'es'}${v.endsWith('.') ? '.' : ''}`;
    if (/^bốc nọc/.test(v)) return `${t} draw${s}`;
    if (/^đang tính/.test(v)) return `${t} ${ban ? 'are' : 'is'} thinking…`;
    if (/^về nhất/.test(v)) return `${t} ${ban ? 'come' : 'comes'} first${v.endsWith('.') ? '.' : ''}`;
    if (/^ù/.test(v)) return `${t} ${ban ? 'have' : 'has'} a full meld${v.endsWith('.') ? '.' : ''}`;
    if (v === 'đánh') return `${t} play${s}`;
    if (/^ăn /.test(v)) return `${t} take${s} ${v.slice(3)}`;
    const m = /^đánh (.+?)( và hạ bài)?(\.?)$/.exec(v);
    return m ? `${t} play${s} ${enBai(m[1])}${m[2] ? ' and melds' : ''}${m[3]}` : null;
  }],
];
// Tra ve cau tieng Anh, hoac null neu chua co
function enTra(s) {
  const so = [], k = s.replace(SO, n => { so.push(n); return '#'; });
  const cham = k.endsWith('.') ? enMap.get(k.slice(0, -1)) : enMap.get(k + '.')?.slice(0, -1);
  const e = enMap.get(k) ?? (cham && k.endsWith('.') ? cham + '.' : cham);
  if (e !== undefined) {
    let i = 0; const v = e.replace(/#/g, () => GIU_SO.test(NGU) ? so[i++] ?? '' : enSo(so[i++] ?? ''));
    return NGU === 'en' || NGU === 'vi' ? v.replace(/(^|[^\d.,])1 (chip|spin|point|card|round|wave|pearl|shot|trap|game|hand)s\b/g, '$11 $2') : v;
  }
  if (/[:!]$/.test(s)) { const v = enTra(s.slice(0, -1)); if (v) return v + s.slice(-1); }
  if (s.startsWith('· ')) { const v = enTra(s.slice(2)); return v && '· ' + v; }
  if (NGU !== 'en' && NGU !== 'vi') return mauTra(s) ?? tenSo(s);
  for (const [r, f] of EN_MAU) { const m = r.exec(s), v = m && f(...m); if (v) return v; }
  return tenSo(s);
}
// Ten da co trong bang kem so: "Mực ống x30", "Trấn Hải 12" (ca, ky nang o cac vung ban ca); "Tám Nghĩa 5 lá" (Dem La), "Rồng Hổ Live"
function tenSo(s) {
  const n = /^(Tuyết Lan|Tám Nghĩa|Hai Thành|Cáo Lém|Bảy Phong|Út Diễm|Năm Khôi|Bạn) (\d+ lá\.?)$/.exec(s) ?? /^(\D+) (Live)$/.exec(s);
  if (n && enMap.has(n[1])) return `${enMap.get(n[1])} ${enTra(n[2]) ?? n[2]}`;
  const m = /^(\D+?) ([x×]?\d[\d.,]*)$/.exec(s); return m && enMap.has(m[1]) ? `${enMap.get(m[1])} ${soNgu(m[2])}` : null;
}
// Ngon ngu khac tieng Anh: cau co ten, la bai tra theo cac khoa co @ trong bang (khoa cu the hon xet truoc)
let mauDs;
function mauTra(s) {
  mauDs ??= [...enMap].filter(([k]) => k.includes('@')).sort((a, b) => b[0].replace(/@/g, '').length - a[0].replace(/@/g, '').length).map(([k, v]) => {
    const p = k.split('@').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const dau = k.startsWith('@ ') ? '(Tuyết Lan|Tám Nghĩa|Hai Thành|Cáo Lém|Bảy Phong|Út Diễm|Năm Khôi)' : null;
    return [new RegExp('^' + p.map((x, i) => i ? (i === 1 && dau ? dau : '((?:(?![.!?:] ).)+?)') + x : x).join('') + '(\\.?)$'), v];
  });
  const la = /^(đôi thông|đôi|ba con|tứ quý|sảnh) /;
  for (const [r, v] of mauDs) {
    const m = r.exec(s);
    if (m) { let i = 1; return v.replace(/@/g, () => { const x = m[i++]; return /^\d[\d.,]*$/.test(x) ? soNgu(x) : la.test(x) ? mauTra(x) ?? x : enDich(x); }) + m[m.length - 1]; }
  }
  // "9 Thỏ ngọc", "Hồng ngọc 3 cột × 1": ten hinh da co trong bang
  const h = /^(\d+) (\D+)$/.exec(s), c = /^(\D+) (\d+) cột × ([\d.,]+)(\.?)$/.exec(s);
  if (h && enMap.has(h[2])) return `${h[1]} × ${enMap.get(h[2])}`;
  if (c && enMap.has(c[1])) return `${enMap.get(c[1])} ${enTra(c[2] + ' cột ×') ?? c[2] + ' ×'} ${soNgu(c[3])}${c[4]}`;
  const ca = /^(\D+) (\d+) cách$/.exec(s); if (ca && enMap.has(ca[1])) return `${enMap.get(ca[1])}: ${enTra(ca[2] + ' cách') ?? ca[2]}`;
  const rh = /^(Rồng|Hổ) ([AJQK])$/.exec(s); if (rh) return `${enDich(rh[1])} ${rh[2]}`;
  const n = /^(Tuyết Lan|Tám Nghĩa|Hai Thành|Cáo Lém|Bảy Phong|Út Diễm|Năm Khôi|Bạn): (.+)$/.exec(s), x = n && enTra(n[2]);
  return x ? `${enDich(n[1])}: ${x}` : null;
}
function enDich(s) {
  // Cau tieng Viet khong dau nao: phai ke ten, neu khong se bi coi la chu nuoc ngoai va bo qua
  if (!DAU.test(s) && !/\b(chip|Con|Cua|Hoa sen|Nai|Quay|Xem)\b|^N\d$|^\s*(?:Chia \(|(?:Chip:?|Tham gia|Cao|CAO|Long Cung|Bom|Thanh long|THAY|Thua|Chia nhanh|xong|xanh|Xanh \d+)\s*$|Ra \d+ xanh|Bi \d+\/|(?:Heo|Voi|Casino Live|Xung EMP|[+-]?[\d.,]+tr|Ra \d+, \d+, \d+ con)\s*$)/.test(s)) return s;
  // Chu da dich co the co dau (Phap, Duc...): khong dich lai, neu khong MutationObserver quay vong
  if (daDich.has(s.trim())) return s;
  const [, a, t, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), gon = t.replace(/\s+/g, ' '), ca = enTra(gon);
  if (ca !== null) { if (NGU !== 'en') daDich.add(ca.trim()); return a + ca + b; }
  for (const cat of [/(?<=[.!?]) (?=\S)/, ' · ', ': ', ', ']) {
    const p = gon.split(cat);
    if (p.length > 1) return a + p.map(enDich).join(typeof cat === 'string' ? cat : ' ') + b;
  }
  if (DAU.test(gon)) (window.enThieu ??= new Set()).add(gon);
  return s;
}
// Dich ca trang roi canh moi thay doi
function nguBat() {
  if (document.title) document.title = enDich(document.title);
  const TT = ['aria-label', 'placeholder', 'title', 'alt', 'data-t'];
  const chu = n => { const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.closest?.('[data-goc]')) return; const v = enDich(n.data === 'Ăn' && p.closest?.('.mb-hang') ? 'Ăn chi' : n.data); if (v !== n.data) n.data = v; }; // Phom: An la lay bai; Mau Binh: An la thang chi
  const the = e => { for (const k of TT) if (e.hasAttribute(k)) { const o = e.getAttribute(k), v = enDich(o); if (v !== o) e.setAttribute(k, v); } };
  const quet = g => {
    if (g.nodeType === 3) return chu(g);
    if (g.nodeType !== 1) return;
    the(g); g.querySelectorAll('[aria-label],[placeholder],[title],[alt],[data-t]').forEach(the);
    const d = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); while (d.nextNode()) chu(d.currentNode);
  };
  quet(document.body);
  new MutationObserver(l => l.forEach(m => m.type === 'characterData' ? chu(m.target) : m.type === 'attributes' ? the(m.target) : m.addedNodes.forEach(quet)))
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: TT });
  const hoi = window.confirm; if (hoi) window.confirm = s => hoi.call(window, enDich(String(s)));
  for (const k of ['fillText', 'strokeText']) { const goc = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (s, ...r) { return goc.call(this, enDich(String(s)), ...r); }; }
}
// Tep g/ngu<ma>.js goi ham nay. Khoa nao tep chua co thi tam hien tieng Anh.
function nguNap(bang) {
  for (const l of bang.trim().split('\n')) { const i = l.indexOf('|'); enMap.set(l.slice(0, i), l.slice(i + 1)); }
  mauDs = undefined;
}
if (NGU !== 'vi' && typeof document !== 'undefined') {
  const de = document.documentElement;
  de.lang = NGU_DS.find(x => x[0] === NGU)[2] ?? NGU;
  // data-cho: trang co them tu dien nap sau tep nay, doi du roi moi dich keo cau bi dich nua chung
  if (NGU === 'en') document.currentScript?.dataset.cho === undefined ? nguBat() : addEventListener('DOMContentLoaded', nguBat);
  else {
    if (NGU === 'ar') {
      de.dir = 'rtl';
      // Ban choi, cot quay, la bai xep theo vi tri: giu trai sang phai, chi chu trong do tu chay theo tieng A Rap
      const kieu = document.createElement('style');
      kieu.textContent = '[dir=rtl] #dlg[class^="g-"] #body{direction:ltr}[dir=rtl] #dlg[class^="g-"] #body :is(h2,h3,p,li,label,span,small,button,td,th,.msg){unicode-bidi:plaintext}[dir=rtl] .ticker{direction:ltr}[dir=rtl] .ticker span{unicode-bidi:plaintext}[dir=rtl] .tuoi18{direction:ltr;unicode-bidi:isolate}';
      document.head.append(kieu);
    }
    const tep = document.createElement('script');
    // Tep ve sau trang: hop hoi 18 tuoi (index.html) an chu toi khi dich xong, de khong loe tieng Viet. Tai hong thi van hien, khong giu nguoi choi lai
    de.dataset.choNgu = ''; const hien = () => delete de.dataset.choNgu;
    tep.src = `g/ngu${NGU}.js`; tep.onload = () => { try { nguBat(); } finally { hien(); } }; tep.onerror = hien;
    document.head.append(tep);
  }
}
function doiNgu(v) { try { localStorage.setItem('omegavi_lang', v); } catch {} location.reload(); }
