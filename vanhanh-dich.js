// Tieng Anh cho trang ho tro va cua hang mo phong (chi DEV). Cung dinh dang va co che voi g/en.js: "tieng Viet|English", so viet la #.
// Nap sau g/en.js. Tep ngon ngu khac (g/ngu<ma>.js) nap sau se de len; khoa chua co thi hien tieng Anh.
const VH_TU = `
Vùng Trời Thép|Steel Skies
Chiến Trường Thép|Steel Battlefield
Cửa hàng chip (mô phỏng)|Chip shop (simulation)
Cửa hàng chip|Chip shop
Trợ giúp|Help
Trung tâm hỗ trợ|Support center
Trung tâm hỗ trợ.|Support center.
Chúng tôi không bao giờ hỏi mật khẩu, mã OTP hay số thẻ.|We never ask for your password, OTP code or card number.
Đừng gửi những thứ đó.|Do not send them.
MÔ PHỎNG, KHÔNG THU TIỀN.|SIMULATION, NO MONEY IS CHARGED.
Giá là đồng giả lập, không hỏi số thẻ hay thông tin trả tiền.|Prices are simulated VND; no card number or payment details are asked for.
Chip chỉ dùng để chơi trong OmegaVI, không đổi ra tiền, quà hay hàng hóa, không chuyển hay bán lại được.|Chips are only for playing in OmegaVI. They cannot be exchanged for money, gifts or goods, transferred or resold.
Chỉ dành cho người từ # tuổi.|For people aged # and over only.
Câu hỏi thường gặp|Frequently asked questions
Chip có đổi ra tiền được không?|Can chips be turned into money?
Không.|No.
Chip chỉ để chơi, không đổi ra tiền, quà hay hàng hóa, không chuyển hay bán lại được.|Chips are only for playing. They cannot be exchanged for money, gifts or goods, transferred or resold.
Cửa hàng chip có thu tiền thật không?|Does the chip shop charge real money?
Cửa hàng là bản mô phỏng, không thu tiền và không hỏi số thẻ.|The shop is a simulation. It charges nothing and never asks for a card number.
Tôi quên mật khẩu thì làm sao?|What if I forget my password?
Bấm Quên mật khẩu ở sảnh.|Tap "Forgot password" in the lobby.
Dùng mã khôi phục được cấp lúc tạo tài khoản, hoặc gửi yêu cầu để người quản lý duyệt.|Use the recovery code issued when the account was created, or send a request for an administrator to approve.
Mất mã khôi phục: gửi yêu cầu hỗ trợ|Lost your recovery code: send a support request
Tài khoản đang tạm khóa vì có người báo bị chiếm.|This account is temporarily locked because someone reported it as taken over.
Vào trang Quên mật khẩu: dùng mã phiếu để đặt mật khẩu mới.|Go to the Forgot password page: use your ticket code to set a new password.
Nếu bạn không báo việc này, gửi yêu cầu hỗ trợ ở đó ngay.|If you did not report this, send a support request there right away.
Quên mật khẩu?|Forgot password?
Có yêu cầu đặt lại mật khẩu tài khoản của bạn.|Someone asked to reset the password of your account.
Xem ngay|Check now
Bật tiếng|Unmute
Tắt tiếng|Mute
Ai được chơi?|Who may play?
Chỉ người từ # tuổi.|Only people aged # and over.
Tôi muốn hạn chế hoặc dừng chơi?|I want to limit or stop playing
Trong cửa hàng bạn có thể hạ hạn mức mua hoặc tự khóa mua.|In the shop you can lower your purchase limit or lock purchases.
Bạn cũng có thể gửi yêu cầu để được hỗ trợ.|You can also send a request for help.
Bao lâu thì được trả lời?|How soon will I get a reply?
Mỗi yêu cầu có hạn trả lời hiện ngay sau khi gửi.|Each request shows its reply deadline as soon as you send it.
Hãy đăng nhập ở sảnh (mục Tính năng) để gửi yêu cầu và xem trả lời.|Log in from the lobby (Features menu) to send requests and read replies.
Gửi yêu cầu|Send a request
Loại yêu cầu|Request type
Tiêu đề|Subject
Nội dung|Message
Yêu cầu của bạn|Your requests
Hạn trả lời|Reply due by
Hỗ trợ trả lời|Support replied
Bạn viết|You wrote
Trả lời thêm|Add a reply
Gửi trả lời|Send reply
Bạn hài lòng mức nào?|How satisfied are you?
Bạn đã đánh giá # sao|You rated # stars
Bạn chưa gửi yêu cầu nào.|You have not sent any request.
Đã nhận yêu cầu số #.|Request no. # received.
Chúng tôi sẽ trả lời trước hạn ghi trong yêu cầu.|We will reply before the deadline shown on the request.
Đã gửi trả lời.|Reply sent.
Cảm ơn bạn đã đánh giá.|Thank you for your rating.
Hoàn đơn số #|Refund for order no. #
Mua chip mô phỏng|Simulated chip purchase
Hoàn đơn mua|Order refund
Khiếu nại ván chơi|Dispute a game round
Lỗi trò chơi|Game bug
Tài khoản bị người khác dùng|Someone else is using my account
Người dưới 18 tuổi|Player under 18
Người dưới # tuổi|Player under #
Tôi muốn dừng hoặc hạn chế chơi|I want to stop or limit my play
Dữ liệu cá nhân|Personal data
Không đồng ý với quyết định|Appeal a decision
Câu hỏi khác|Other question
Đang xử lý|In progress
Chờ khách|Waiting for you
Đã giải quyết|Resolved
Đã đóng|Closed
Đừng gửi số thẻ hay thông tin trả tiền.|Do not send card numbers or payment details.
Hãy xóa dãy số đó rồi gửi lại.|Remove those digits and send again.
Tiêu đề từ # đến # ký tự.|The subject must be # to # characters.
Nội dung từ # đến # ký tự.|The message must be # to # characters.
Chọn loại yêu cầu.|Choose a request type.
Bạn đã gửi # yêu cầu trong # giờ qua.|You have sent # requests in the last # hours.
Bạn đang có # yêu cầu chưa xong.|You already have # unresolved requests.
Hãy trả lời thêm trong yêu cầu đã gửi.|Please reply inside an existing request.
Không có yêu cầu này.|No such request.
Yêu cầu này đã đóng quá # ngày.|This request was closed more than # days ago.
Yêu cầu này đã quá dài.|This request is too long.
Hãy gửi yêu cầu mới.|Please send a new request.
Chỉ đánh giá yêu cầu đã giải quyết.|You can only rate a resolved request.
Chọn từ # đến # sao.|Choose # to # stars.
Bạn đã đánh giá rồi.|You have already rated it.
Xác nhận độ tuổi|Confirm your age
Tôi xác nhận mình đã đủ # tuổi trở lên.|I confirm that I am # or older.
Vào cửa hàng|Enter the shop
Cửa hàng chỉ dành cho người từ # tuổi.|The shop is for people aged # and over only.
Bạn luôn có chip miễn phí mỗi ngày, không mua vẫn chơi được.|You always get free chips every day; you can play without buying.
Kịch bản thanh toán giả lập (để thử)|Simulated payment outcome (for testing)
Thành công|Success
Đang chờ|Pending
Khách hủy|Cancelled by buyer
Lỗi thanh toán|Payment failed
Gói Nhỏ|Small pack
Gói Vừa|Medium pack
Gói Lớn|Large pack
Gói Rất lớn|Extra large pack
Gói Lớn nhất|Largest pack
# USD giả lập|# simulated USD
USD giả lập|Simulated USD
Mua (mô phỏng)|Buy (simulation)
Hạn mức mua|Purchase limits
# đ|# VND
# USD giả lập (đơn vị cũ)|# simulated USD (old unit)
Hôm nay đã dùng # / # đ|Used today: # / # VND
Tháng này đã dùng # / # đ|Used this month: # / # VND
Hạn mức ngày (đồng)|Daily limit (VND)
Hạn mức tháng (đồng)|Monthly limit (VND)
Hạ mức có tác dụng ngay.|Lowering takes effect immediately.
Nâng mức phải chờ # giờ rồi bấm lưu lại để xác nhận.|Raising needs a # hour wait, then save again to confirm.
Xác nhận nâng mức từ|Confirm the increase from
Lưu hạn mức|Save limits
Tự khóa mua|Lock my purchases
Đã khóa thì không mở sớm được.|A lock cannot be lifted early.
Vĩnh viễn|Permanent
Lịch sử đơn|Order history
Đơn|Order
Lúc|Time
Gói chip|Chip pack
Chưa có đơn nào.|No orders yet.
Yêu cầu hoàn|Request a refund
Đã giao chip|Chips delivered
Đang chờ thanh toán|Payment pending
Đã hủy|Cancelled
Thanh toán lỗi|Payment failed
Đã hoàn|Refunded
(thu # chip)|(# chips taken back)
Tài khoản này đang bị khóa mua.|Purchases are locked for this account.
Bạn đã tự khóa mua vĩnh viễn.|You have locked your purchases permanently.
Bạn đang tự khóa mua đến|Your purchases are locked until
Bạn đang tự khóa mua.|Your purchases are locked.
Đây là lần mua thêm trong ngày.|This is another purchase today.
Bạn vẫn muốn mua?|Do you still want to buy?
Mô phỏng, không thu tiền.|Simulation, no money is charged.
Bạn nhận # chip.|You receive # chips.
Chip không đổi ra tiền.|Chips cannot be exchanged for money.
Khóa mua và không thể mở sớm.|Purchases will be locked and cannot be unlocked early.
Bạn chắc chứ?|Are you sure?
Đã giao chip vào ví (mô phỏng, không thu tiền).|Chips added to your wallet (simulation, no money charged).
Đơn đang chờ thanh toán giả lập, chưa cộng chip.|The order is waiting for the simulated payment; no chips yet.
Đã hủy, không cộng chip.|Cancelled; no chips added.
Thanh toán giả lập bị lỗi, không cộng chip.|The simulated payment failed; no chips added.
Đơn này đã xử lý rồi.|This order was already processed.
Mức nâng sẽ chờ # giờ.|The increase will wait # hours.
Đã lưu hạn mức.|Limits saved.
Đã khóa mua.|Purchases locked.
Cửa hàng mô phỏng không nhận thông tin thanh toán hay dữ liệu lạ.|The simulated shop accepts no payment details or unknown data.
Khóa này đã dùng cho gói khác.|This key was already used for another pack.
Hãy xác nhận bạn từ # tuổi trước khi mua.|Confirm you are # or older before buying.
Gói này đang tạm ngừng.|This pack is currently unavailable.
Gói này vượt hạn mức mua trong ngày của bạn.|This pack is over your daily purchase limit.
Gói này vượt hạn mức mua trong tháng của bạn.|This pack is over your monthly purchase limit.
Đây là lần mua thêm trong ngày, cần xác nhận lại.|This is another purchase today and needs confirmation.
Hạn mức không vượt # USD một ngày và # USD một tháng.|Limits cannot exceed # USD a day and # USD a month.
Chọn thời gian khóa.|Choose a lock period.
Không có đơn này.|No such order.
Ví đã quá lớn.|Your wallet is too large.
Nạp, rút, VIP (giả lập)|Deposit, withdraw, VIP (simulated)
Nạp, rút và VIP|Deposit, withdraw and VIP
GIẢ LẬP, KHÔNG CÓ TIỀN THẬT.|SIMULATED, NO REAL MONEY.
Đừng chuyển tiền thật, đừng nhập số tài khoản hay mã thẻ thật.|Do not send real money or enter real account numbers or card codes.
Rút cũng là giả lập: không có tiền nào được chuyển.|Withdrawals are simulated too: no money is ever sent.
Tiếp tục|Continue
Nạp|Deposit
Rút|Withdraw
Hạng VIP|VIP tier
Ngân hàng giả lập|Simulated bank
Thẻ cào giả lập|Simulated scratch card
Chuyển khoản giả lập|Simulated transfer
Lý do từ chối|Reason for rejection
Lý do cần xem tay|Reason for manual review
Chưa có hạng|No tier yet
Kim cương|Diamond
Ngân hàng|Bank
Số tài khoản giả|Fake account number
Nội dung chuyển khoản|Transfer note
Chép|Copy
Đã chép.|Copied.
Đã bôi đen, hãy tự chép.|Selected; please copy it yourself.
Ghi đúng nội dung, không thêm chữ nào khác.|Use exactly this note and add nothing else.
Bỏ dấu thì tên của bạn trùng với tên khác. Hãy chép đúng cả dấu. Nội dung không dấu sẽ được xem tay.|Without accents your name is the same as another name. Copy it exactly, accents included. Notes without accents are checked by hand.
Chưa có tài khoản nhận nào đang bật.|No receiving account is active.
# USD|# USD
Mỗi lần từ # đ đến # đ|Each deposit from # VND to # VND
Mở app ngân hàng giả lập|Open the simulated bank app
Mã thẻ cào giả lập|Simulated scratch card code
Mã do quản trị bản DEV tạo, dùng một lần.|Codes are created by the DEV admin and work once.
Đừng nhập mã thẻ thật.|Do not enter a real card code.
Nạp thẻ giả lập|Redeem simulated card
Tính chung với cửa hàng chip.|Counted together with the chip shop.
Đặt hạn mức hoặc tự khóa mua|Set limits or lock purchases
Cần giúp về giao dịch|Get help with a transaction
Giao dịch nạp|Deposits
Chưa có giao dịch nào.|No transactions yet.
Tài khoản nhận giả|Fake receiving account
Số chip muốn rút|Chips to withdraw
Rút ít nhất # chip.|Withdraw at least # chips.
Hôm nay đã rút # / # chip|Withdrawn today: # / # chips
Chip được giữ lại ngay khi gửi lệnh.|Chips are held as soon as you send the request.
Bạn hủy được khi lệnh chưa duyệt.|You can cancel until it is approved.
Gửi lệnh rút giả lập|Send simulated withdrawal
Lệnh rút|Withdrawals
Chưa có lệnh rút nào.|No withdrawals yet.
Hủy lệnh|Cancel request
Rút giả lập, không có tiền nào được chuyển.|Simulated withdrawal, no money is sent.
Giữ lại # chip.|# chips will be held.
Đã gửi lệnh rút, chip đang được giữ.|Withdrawal sent; the chips are on hold.
Lệnh rút này đã gửi từ trước, không giữ thêm chip.|This withdrawal was already sent; no more chips are held.
Đã hủy, chip đã về ví.|Cancelled; the chips are back in your wallet.
Tổng nạp giả lập|Total simulated deposits
Bạn đã có nhân viên phụ trách riêng.|You have your own account manager.
Vào bàn riêng Rồng Hổ|Enter the private Dragon Tiger table
Từ # đ|From # VND
Huy hiệu|Badge
Hỗ trợ ưu tiên|Priority support
Bàn riêng|Private table
Nhân viên phụ trách|Account manager
Hạng không đổi tỉ lệ trả, không tặng chip và không nới hạn mức.|Tiers do not change payout rates, give chips or raise limits.
Mọi hạng đều tự đặt được hạn mức nạp và tự khóa.|Every tier can set deposit limits and self-lock.
Thẻ này bạn đã nạp rồi.|You already redeemed this card.
Đã cộng chip vào ví (giả lập).|Chips added to your wallet (simulated).
Đã nhận thẻ, đang chờ cộng chip.|Card received; chips are pending.
Chờ cộng chip|Waiting for chips
Cần xem tay|Needs manual review
Đã cộng chip|Chips added
Từ chối|Rejected
Chờ duyệt, đang giữ chip|Awaiting approval, chips on hold
Đã duyệt (giả lập)|Approved (simulated)
Từ chối, đã trả chip|Rejected, chips returned
Đã hủy, đã trả chip|Cancelled, chips returned
Thiếu nội dung chuyển khoản.|The transfer note is missing.
Không có tài khoản nào khớp nội dung.|No account matches the note.
Nội dung khớp nhiều tài khoản.|The note matches several accounts.
Tài khoản nhận đang tắt.|The receiving account is off.
Số tiền ngoài mức cho phép một lần.|The amount is outside the allowed range per deposit.
Tài khoản người chơi đang bị khóa.|The player account is locked.
Người chơi chưa xác nhận từ # tuổi.|The player has not confirmed being # or older.
Người chơi đang tự khóa mua.|The player has locked their own purchases.
Bạn đã tự khóa đặt cược tới #:#:# #/#/#.|You have locked your own betting until #:#:# #/#/#.
Vượt giới hạn mỗi ván bạn đã đặt: # chip.|Over the per-round limit you set: # chips.
Vượt giới hạn cược trong ngày bạn đã đặt: # chip, hôm nay đã cược #.|Over the daily betting limit you set: # chips; bet today: #.
Bạn đã chơi đủ # phút bạn đặt cho hôm nay.|You have played the # minutes you set for today.
Số chip mua trong ngày đã lớn, đơn chờ nhân viên giao.|Today's purchased chips are already large; staff must deliver this order.
Số chip nạp trong ngày đã lớn, cần người xem tay.|Today's top-up chips are already large; staff must review this one.
Người chơi đang tự khóa đặt cược.|The player has locked their own betting.
Bạn đang tự khóa đặt cược nên không mua được.|You have locked your own betting, so you cannot buy.
Bạn đang tự khóa đặt cược nên không nạp được. Rút vẫn được.|You have locked your own betting, so you cannot top up. You can still withdraw.
Bạn đang tự khóa đặt cược nên không nạp được. Phần chip còn điều kiện cược chưa rút được cho tới khi cược đủ.|You have locked your own betting, so you cannot top up. Chips still under a wagering requirement cannot be withdrawn until it is met.
Khuyến mãi vừa đổi. Xem lại điều kiện rồi nhận.|The promotion has just changed. Check the terms again, then claim.
Gói này vừa đổi giá hoặc số chip. Xem lại rồi hãy mua.|The price or chip amount of this package has just changed. Check it again before buying.
Lần bấm trước đã đăng ký xong, lần này không mua thêm.|Your previous tap already signed you up; nothing more was bought this time.
Vượt hạn mức trong ngày của người chơi.|Over the player's daily limit.
Vượt hạn mức trong tháng của người chơi.|Over the player's monthly limit.
Trang này chỉ tạo giao dịch thử trong bản DEV, không nối với ngân hàng nào.|This page only creates test transactions in the DEV build and is not connected to any bank.
Tài khoản nhận|Receiving account
Số tiền (đồng)|Amount (VND)
Chuyển|Send
Sao kê giả lập|Simulated statement
Đã chuyển|Sent
Nhận từ lệnh rút|Received from a withdrawal
Đã chuyển (giả lập).|Sent (simulated).
Trang giả lập không nhận thông tin thanh toán hay dữ liệu lạ.|The simulated pages accept no payment details or unknown data.
Số tiền từ # đ đến # đ.|The amount must be # to # VND.
Nội dung tối đa # ký tự.|The note can have at most # characters.
Chỉ nhận mã thẻ cào giả lập có tiền tố GIA-.|Only simulated card codes starting with GIA- are accepted.
Mã thẻ giả lập không đúng hoặc đã dùng.|The simulated card code is wrong or already used.
Chọn tài khoản nhận giả.|Choose a fake receiving account.
Hãy xác nhận bạn từ # tuổi trước.|Confirm you are # or older first.
Không có lệnh rút này.|No such withdrawal.
Không có giao dịch này.|No such transaction.
Không có tài khoản nhận này.|No such receiving account.
Lệnh rút này đã xử lý rồi.|This withdrawal was already processed.
Mỗi ngày rút tối đa # chip.|You can withdraw at most # chips a day.
Ví chỉ còn # chip.|Your wallet only has # chips.
Bàn riêng Rồng Hổ|Private Dragon Tiger table
Cùng luật, cùng tỉ lệ trả và cùng cách rút kết quả với bàn Rồng Hổ chung.|Same rules, same payouts and same way of drawing results as the public Dragon Tiger table.
Bàn riêng mở từ hạng Vàng.|The private table opens from the Gold tier.
Bàn Rồng Hổ chung có cùng luật và tỉ lệ trả.|The public Dragon Tiger table has the same rules and payouts.
Hạng của bạn đã đổi nên bạn không còn vào được bàn riêng.|Your tier has changed, so you can no longer enter the private table.
Chip này vẫn là của bạn.|These chips are still yours.
Bấm nút dưới đây để lấy về, hoặc dùng ở các bàn Casino Live chung.|Press the button below to take them back, or use them at the public Casino Live tables.
Bạn còn cược đang chờ kết quả.|You still have a bet waiting for its result.
Thắng hay hoàn thì chip về đây khi ván xong.|Winnings or refunds will arrive here when the round ends.
Mở kết quả|Revealing the result
Xóa cược|Clear bets
Số chip mang vào bàn|Chips to bring to the table
Mang chip vào|Bring chips in
Đã mang chip vào bàn.|Chips are at the table.
Đã mang chip về ví.|Chips are back in your wallet.
‹ Nạp, rút và VIP|‹ Deposit, withdraw and VIP
Khi rút, # chip đổi # đ.|When you withdraw, # chip = # VND.
(đã ẩn)|(hidden)
Số tiền quá nhỏ, chưa đổi được chip nào.|The amount is too small for even one chip.
Nội dung có dãy số dài giống số tài khoản hay số điện thoại. Hãy xóa dãy số đó, chỉ ghi tên tài khoản.|The note has a long number that looks like an account or phone number. Remove it and write only the account name.
Tài khoản còn lệnh rút giả lập đang chờ. Hủy lệnh đó trong trang Nạp, rút và VIP rồi xóa.|This account still has a pending simulated withdrawal. Cancel it on the Deposit, withdraw and VIP page, then delete.
Cam kết ván này|This round's commitment
Đang lấy cam kết…|Getting the commitment…
Chưa lấy được cam kết. Vẫn đặt được, biên lai sẽ ghi bạn chưa nhận cam kết.|Could not get the commitment. You can still bet; the receipt will say you had not received it.
Máy chủ đã khóa hạt của ván bằng mã này trước khi bạn đặt.|The server locked this round's seed with this code before you bet.
Xem biên lai|View receipts
Tài khoản này đã bị xóa.|This account has been deleted.
Mở trang Ván của tôi ở sảnh (/toi) để đặt giới hạn cược, giới hạn thời gian chơi hoặc tự khóa đặt cược.|Open My rounds in the lobby (/toi) to set betting limits, play time limits or lock your betting.
Giới hạn chơi|Play limits
Hôm nay bạn đã chơi # giờ.|You have played # h today.
Hôm nay bạn đã chơi # giờ # phút.|You have played # h # min today.
Tỉ lệ trả công khai|Published payout rates
Tỉ lệ trả là trung bình dài hạn của rất nhiều ván, không phải lời hứa cho ván sắp tới.|The payout rate is a long-run average over a great many rounds, not a promise about the next one.
Ván sau không bù cho ván trước.|Later rounds do not make up for earlier ones.
Cách đọc các con số|How to read these numbers
Đang công bố|Published
mức tính bằng công thức từ luật và bảng trả của trò, áp dụng như nhau cho mọi người.|calculated from the game's rules and paytable, the same for everyone.
Trò có nhiều cửa thì ghi mức thấp nhất và cao nhất.|Games with several bets show the lowest and highest rate.
Đo được|Measured
tổng chip trả chia tổng chip đặt của các ván đã xong trong # ngày gần nhất, kể từ lần đổi tỉ lệ gần nhất.|total chips paid divided by total chips bet over finished rounds in the last # days, counted from the latest rate change.
Khoảng sai số #%|#% margin of error
tính từ độ chênh thật giữa các ván.|calculated from the actual spread between rounds.
Khoảng rộng nghĩa là số đo còn dao động nhiều.|A wide range means the measurement still varies a lot.
Trò có giải lớn hiếm gặp thì sai số thật có thể rộng hơn.|For games with rare big prizes the true error may be wider.
Cứ khoảng # trò thì có # trò mà tỉ lệ thật nằm ngoài khoảng, chỉ do ngẫu nhiên.|In about every # games, # will have a true rate outside the range purely by chance.
Đo được cao hay thấp không cho biết ván tới thắng hay thua.|A high or low measurement does not tell you whether the next round wins or loses.
Số ván làm tròn xuống hàng trăm.|Round counts are rounded down to the nearest hundred.
Không tính tài khoản máy, tài khoản thử và ván bị ép kết quả.|Bot accounts, test accounts and rounds with a forced result are not counted.
Ở Casino Live, mỗi ván của bàn tính là một ván.|In Casino Live, each table round counts as one round.
Số liệu lúc|Figures as of
Tìm trò|Find a game
Không tìm thấy trò nào.|No games found.
Chưa đủ ván để công bố|Not enough rounds to publish
Chưa đủ người chơi để công bố|Not enough players to publish
Không có mức công bố|No published rate
Trò này không chỉnh được tỉ lệ trả.|The payout rate of this game cannot be adjusted.
Kết quả phụ thuộc lúc bạn rút hay dừng nên không có một con số chung.|The result depends on when you draw or stand, so there is no single figure.
Bài đối kháng: kết quả do lá bài và cách đánh.|Player-versus-player cards: the result depends on the cards and how they are played.
Phế #% tính trên số chip người nhất thu được.|A #% fee is taken from the chips the first-place player collects.
Đo từ ngày|Measured since
Mức công bố tính cho từng bước.|The published rate is per step.
Ván đi nhiều bước thì tỉ lệ của cả ván thấp hơn.|Over several steps, the rate for the whole round is lower.
Mức công bố từng cửa|Published rate for each bet
Cửa|Bet type
Tỉ lệ trả|Payout rate
Lịch sử đổi tỉ lệ|Rate change history
Chưa đổi tỉ lệ lần nào.|The rate has never been changed.
Chỉ hiện # lần đổi gần nhất.|Only the latest # changes are shown.
Mục|Item
Cũ|Old
Mức chung|Overall rate
Mặc định|Default
Theo mức chung|Follows the overall rate
Tắt|Off
Giá|Price
Bắt|Catch
Phí|Fee
# lần, cơ hội #/#|# times, chance #/#
Nổ hũ: cơ hội #/# nhận thêm # lần số chip đã đặt.|Jackpot: a #/# chance to receive an extra # times the chips bet.
Trung bình cộng thêm #%, chưa nằm trong mức công bố nhưng có trong số đo được.|On average this adds #%, which is not in the published rate but is in the measured one.
chưa trừ phí đổi # chip.|before the # chip switching fee.
Phí này tính vào chip đặt nên tỉ lệ đo được có thể thấp hơn mức công bố.|The fee counts as chips bet, so the measured rate can be lower than the published one.
Mức Êm|Calm level
Mức Gắt|Wild level
Không tính được: các ván trả y như nhau.|Cannot be calculated: every round paid the same.
Dưới # ván, hoặc tiền cược dồn vào quá ít ván, thì ghi chưa đủ ván.|Below # rounds, or when the bets are concentrated in too few rounds, we say there are not enough rounds.
Dưới # người chơi, hoặc một người chiếm quá nửa số ván hay tiền cược, thì ghi chưa đủ người chơi.|With fewer than # players, or when one player accounts for more than half of the rounds or the chips bet, we say there are not enough players.
Nổ hũ: bạn nhận thêm # chip.|Jackpot: you got # extra chips.
Bàn Casino Live cùng tên áp cùng mức nổ hũ này.|The Live Casino table of the same name uses this same jackpot.
Vượt giới hạn thua mỗi ngày bạn đã đặt: # chip.|Over the daily loss limit you set: # chips.
Hôm nay bạn còn được thua # chip, lệnh này có thể thua #.|You can still lose # chips today; this bet could lose #.
Lỗi #|Error #
Trình duyệt chỉ cho tính khi mở bằng localhost hoặc HTTPS.|The browser only allows this calculation over localhost or HTTPS.
Đã mở hạt: kiểm được|Seed revealed: can be checked
VÁN BỊ ÉP: kết quả do quản trị sắp, không phải ngẫu nhiên|FORCED ROUND: the result was set by an administrator, not random
Đang chơi: hạt chưa mở|In progress: seed not revealed yet
Ván cũ, không có cam kết|Old round, no commitment
Ván bị ngắt: đã hoàn chip, không rút kết quả|Round interrupted: chips refunded, no result drawn
Cam kết và hạt của bạn khớp với bản máy này lưu lúc đặt.|The commitment and your seed match the copy this device saved when you bet.
KHÔNG KHỚP VỚI BẢN MÁY NÀY LƯU LÚC ĐẶT: cam kết hoặc hạt trong biên lai đã khác lúc bạn đặt.|DOES NOT MATCH THE COPY SAVED ON THIS DEVICE: the commitment or seed in the receipt differs from when you bet.
Đừng tin kết quả kiểm lại của ván này.|Do not trust the re-check of this round.
Không đối chiếu được: máy này không có bản lưu cam kết của ván (đặt ở máy khác, ván đã cũ, hoặc đã xóa dữ liệu trang).|Cannot compare: this device has no saved commitment for the round (bet on another device, old round, or site data cleared).
Nếu máy chủ đổi hạt sau ván thì trang này không phát hiện được.|If the server changed the seed after the round, this page cannot detect it.
Kết quả tính lại khác kết quả ghi trong biên lai.|The recalculated result differs from the one on the receipt.
Tiền trả: tính lại ra #, biên lai ghi #.|Payout: recalculated #, receipt says #.
Nổ hũ: tính lại ra #, biên lai ghi #.|Jackpot: recalculated #, receipt says #.
Tiền đặt: tính lại ra #, biên lai ghi #.|Bet: recalculated #, receipt says #.
Mức trả ghi trong biên lai khác mức màn chơi gửi lúc đặt, hoặc không hợp lệ.|The payout level on the receipt differs from the one the game screen sent with the bet, or is invalid.
Dãy số không đúng thứ tự hoặc số lượng mà luật trò cần.|The numbers do not have the order or count the game rules need.
Lệnh hoặc kết quả trong biên lai không chạy được theo luật trò.|The moves or the result on the receipt cannot be played under the game rules.
Chưa tính lại được trò này: kết quả và tiền trả chưa được kiểm.|This game cannot be recalculated yet: the result and payout have not been checked.
Không đủ dữ liệu để tính lại: biên lai chỉ ghi phần đầu của ván dài.|Not enough data to recalculate: the receipt only holds the first part of a long round.
Không đủ dữ liệu để tính lại: biên lai của ván này không ghi mức trả lúc mở ván.|Not enough data to recalculate: this receipt does not record the payout level when the round opened.
Không chạy được phần tính lại trên máy này: kết quả và tiền trả chưa được kiểm.|The recalculation could not run on this device: the result and payout have not been checked.
KHÔNG KHỚP: tính lại theo luật trò thì khác biên lai.|MISMATCH: recalculating with the game rules differs from the receipt.
Kết quả tính lại|Recalculated result
Mã trò trên máy chủ đã đổi từ lúc mở ván này, nên chỗ khác có thể do luật đổi.|The game code on the server has changed since this round opened, so the difference may come from a rule change.
Hạt hoặc dãy số sai nên phần tính lại theo luật trò không có giá trị.|The seed or the numbers are wrong, so recalculating with the game rules proves nothing.
Tính lại theo luật trò: kết quả và nổ hũ khớp, tiền trả nằm trong khoảng cho phép.|Recalculated with the game rules: result and jackpot match, payout is within the allowed range.
Tính lại theo luật trò: kết quả, tiền trả và nổ hũ đều khớp với biên lai.|Recalculated with the game rules: result, payout and jackpot all match the receipt.
Bàn Live làm tròn chip lẻ ngoài dãy số: tiền trả đúng từ # đến #.|Live tables round fractional chips outside the number sequence: the correct payout is from # to #.
Lúc thu dây tính theo đồng hồ máy chủ, trang này không kiểm được.|The cash-out moment uses the server clock, which this page cannot check.
Phần tính lại dùng cược ghi trong biên lai: hãy xem đó có đúng là cược bạn đã đặt.|The recalculation uses the bet on the receipt: check that it is really the bet you placed.
Bảng trả áp cho ván này (tỉ lệ trả trung bình)|Payout table for this round (average return)
Mã ván|Round ID
Đặt #, nhận #, trong đó nổ hũ #.|Bet #, received #, including a jackpot of #.
Đặt #, nhận #.|Bet #, received #.
Đặt #, lãi #.|Bet #, won #.
Đặt #, lỗ #.|Bet #, lost #.
Lãi lỗ ở ví bàn Live: +#.|Net in the Live table wallet: +#.
Lãi lỗ ở ví bàn Live: -#.|Net in the Live table wallet: -#.
Sổ cái: +#.|Ledger: +#.
Sổ cái: -#.|Ledger: -#.
Sổ cái: +#, số dư sau #.|Ledger: +#, balance after #.
Sổ cái: -#, số dư sau #.|Ledger: -#, balance after #.
Sổ bàn Live khớp với ván.|The Live table ledger matches the round.
SỔ BÀN LIVE KHÔNG KHỚP VỚI VÁN.|THE LIVE TABLE LEDGER DOES NOT MATCH THE ROUND.
Sổ cái khớp với ván.|The ledger matches the round.
SỔ CÁI KHÔNG KHỚP VỚI VÁN.|THE LEDGER DOES NOT MATCH THE ROUND.
Casino Live giữ chip ở ví bàn, không ghi từng ván vào sổ cái.|Live Casino keeps chips in the table wallet and does not write each round to the ledger.
Không có dòng sổ: ván hoà vốn, số dư không đổi.|No ledger entry: the round broke even and the balance did not change.
Ván dài # lượt: phần sổ cái và phần cược chỉ liệt kê # lượt đầu.|Long round of # moves: the ledger and bet lists only show the first #.
Tổng tiền ở trên tính đủ cả ván.|The totals above cover the whole round.
Cam kết máy này đã lưu lúc đặt|Commitment this device saved when you bet
Hạt máy này đã lưu lúc đặt|Seed this device saved when you bet
Cam kết|Commitment
Hạt máy chủ|Server seed
Hạt máy chủ: chưa mở.|Server seed: not revealed yet.
Hạt của bạn|Your seed
Hạt của bạn: không góp.|Your seed: none added.
Hạt của cả bàn|Whole table's seed
Hạt của cả bàn: không ai góp.|Whole table's seed: nobody added one.
Hạt của cả bàn: chưa mở.|Whole table's seed: not revealed yet.
Bạn nhận cam kết trước khi đặt: có.|You received the commitment before betting: yes.
Bạn nhận cam kết trước khi đặt: không.|You received the commitment before betting: no.
Mức trả lúc mở ván: mặc định của trò.|Payout level when the round opened: the game's default.
Mức trả lúc mở ván: quản trị đặt #%.|Payout level when the round opened: set to #% by an administrator.
Nổ hũ lúc mở ván: cơ hội #/#, thưởng # lần tiền đặt.|Jackpot when the round opened: #/# chance, pays # times the bet.
Nổ hũ lúc mở ván: tắt.|Jackpot when the round opened: off.
Lượt rút nổ hũ của bạn là số thứ # trong dãy, ra # trong # số tính từ #.|Your jackpot draw is number # in the sequence; it came out # of # numbers counted from #.
Ra # là trúng.|Drawing # wins.
Kiểm lại trên máy này|Re-check on this device
Hạt đúng với cam kết ghi trong biên lai.|The seed matches the commitment on the receipt.
HẠT KHÔNG ĐÚNG VỚI CAM KẾT GHI TRONG BIÊN LAI.|THE SEED DOES NOT MATCH THE COMMITMENT ON THE RECEIPT.
# số KHÔNG khớp.|Numbers that do NOT match: #.
# số ngẫu nhiên tính lại đều khớp (mẻ dài, chỉ ghi phần đầu).|Random numbers recalculated, all match: # (long net, only the first part is recorded).
# số ngẫu nhiên tính lại đều khớp.|Random numbers recalculated, all match: #.
HẠT CỦA BẠN KHÔNG CÓ TRONG HẠT CỦA VÁN.|YOUR SEED IS NOT PART OF THE ROUND'S SEED.
Hạt của bạn có trong hạt của ván.|Your seed is part of the round's seed.
Hạt của người khác bạn không kiểm được.|You cannot check other players' seeds.
Các số theo thứ tự rút (số trong khoảng # tới n−#)|Numbers in draw order (each from # to n−#)
Bộ bài sau khi xáo (máy chủ chia từ bộ này)|Deck after shuffling (the server deals from this deck)
Hãy đăng nhập ở sảnh rồi mở lại trang này.|Log in from the lobby, then reopen this page.
Cược tối đa mỗi ván (chip)|Maximum bet per round (chips)
Tổng cược tối đa mỗi ngày (chip)|Maximum total bets per day (chips)
Thua tối đa mỗi ngày (chip)|Maximum loss per day (chips)
Thời gian chơi tối đa mỗi ngày (phút)|Maximum play time per day (minutes)
Giới hạn của tôi|My limits
Hôm nay: đã cược # chip, đang lời # chip, chơi khoảng # phút.|Today: bet # chips, up # chips, played about # minutes.
Hôm nay: đã cược # chip, đang thua # chip, chơi khoảng # phút.|Today: bet # chips, down # chips, played about # minutes.
Siết giới hạn áp ngay; nới hoặc bỏ phải chờ # ngày.|Tighter limits apply at once; loosening or removing one takes # days.
Máy chủ chặn đặt thêm, ván đang dở vẫn chơi nốt được.|The server blocks new bets, but you can finish a round in progress.
Thời gian tính giữa các lần cược cách nhau không quá # phút.|Time counts between bets no more than # minutes apart.
Chip trong ván đang dở tính như đã thua cho tới khi ván xong.|Chips in an unfinished round count as lost until the round ends.
Nổ hũ, quà và mã không tính là thắng.|Jackpots, gifts and codes do not count as winnings.
không giới hạn|no limit
Đang chờ: #, áp từ #:#:# #/#/#|Pending: #, applies from #:#:# #/#/#
Đang chờ: bỏ giới hạn, áp từ #:#:# #/#/#|Pending: remove the limit, applies from #:#:# #/#/#
Hủy yêu cầu này, giữ mức đang áp|Cancel this request, keep the current limit
Lưu giới hạn|Save limits
Tự khóa đặt cược|Self-exclusion from betting
Đang khóa tới #:#:# #/#/#.|Locked until #:#:# #/#/#.
# tháng|# months
# năm|# year
Tự khóa|Lock myself out
Đã khóa thì không ai mở sớm được, kể cả quản trị.|Once locked, nobody can unlock it early, not even an administrator.
Khóa?|Lock?
Ván của tôi (DEV)|My rounds (DEV)
← Về sảnh|← Back to lobby
Ván của tôi|My rounds
Biên lai từng ván|Receipt for each round
Tiền lấy từ sổ cái.|Amounts come from the ledger.
Giữ # ngày.|Kept for # days.
Trước ván máy chủ công bố cam kết, là SHA-# của hạt bí mật.|Before the round the server publishes a commitment, the SHA-# of a secret seed.
Trình duyệt góp thêm hạt của bạn, xong ván máy chủ mới mở hạt.|Your browser adds your own seed, and the server reveals its seed only after the round.
Ở Casino Live cả bàn chung một hạt máy chủ, hạt khách là hạt của mọi người đặt gộp lại: bạn chỉ kiểm được hạt của mình có trong đó.|In Live Casino the whole table shares one server seed, and the client seed joins the seeds of everyone who bet: you can only check that yours is in it.
Nút Kiểm lại tính ngay trên máy bạn: dãy số từ hạt, rồi kết quả, tiền trả và nổ hũ theo đúng luật của trò.|The Re-check button calculates on your own device: the numbers from the seed, then the result, payout and jackpot under the game's own rules.
Trò chưa tính lại được thì trang ghi rõ.|If a game cannot be recalculated yet, the page says so.
Phần này không chứng minh tỉ lệ trả tốt và không thay được kiểm định.|This does not prove the payout rate is good and does not replace certified testing.
Xem thêm|Show more
Không có biên lai này.|No such receipt.
Vượt giới hạn cược trong tuần bạn đã đặt: # chip, tuần này đã cược #.|Over the weekly betting limit you set: # chips; bet this week: #.
Vượt giới hạn cược trong tháng bạn đã đặt: # chip, tháng này đã cược #.|Over the monthly betting limit you set: # chips; bet this month: #.
Vượt giới hạn thua mỗi tuần bạn đã đặt: # chip.|Over the weekly loss limit you set: # chips.
Vượt giới hạn thua mỗi tháng bạn đã đặt: # chip.|Over the monthly loss limit you set: # chips.
Tuần này bạn còn được thua # chip, lệnh này có thể thua #.|You can still lose # chips this week; this bet could lose #.
Tháng này bạn còn được thua # chip, lệnh này có thể thua #.|You can still lose # chips this month; this bet could lose #.
Tổng cược tối đa mỗi tuần (chip)|Maximum total bet per week (chips)
Tổng cược tối đa mỗi tháng (chip)|Maximum total bet per month (chips)
Thua tối đa mỗi tuần (chip)|Maximum loss per week (chips)
Thua tối đa mỗi tháng (chip)|Maximum loss per month (chips)
Tuần này (từ #/#/#): đã cược # chip, đang lời # chip.|This week (from #/#/#): bet # chips, up # chips.
Tháng này (từ #/#/#): đã cược # chip, đang lời # chip.|This month (from #/#/#): bet # chips, up # chips.
Tuần này (từ #/#/#): đã cược # chip, đang thua # chip.|This week (from #/#/#): bet # chips, down # chips.
Tháng này (từ #/#/#): đã cược # chip, đang thua # chip.|This month (from #/#/#): bet # chips, down # chips.
Tuần này: số cược chỉ có từ ngày #/#/#, các ngày trước không được tính.|This week: bets are only on record from #/#/#; earlier days are not counted.
Tháng này: số cược chỉ có từ ngày #/#/#, các ngày trước không được tính.|This month: bets are only on record from #/#/#; earlier days are not counted.
Tuần này: số thua chỉ tính từ ngày #/#/#, các ngày trước máy chủ chưa ghi đủ.|This week: losses are only counted from #/#/#; the server has no full record of earlier days.
Tháng này: số thua chỉ tính từ ngày #/#/#, các ngày trước máy chủ chưa ghi đủ.|This month: losses are only counted from #/#/#; the server has no full record of earlier days.
Tuần bắt đầu thứ Hai, tháng tính theo lịch, theo giờ máy chủ.|Weeks start on Monday and months follow the calendar, in server time.
Số thua là chip đã đặt trừ chip các ván trả lại, tính vào ngày mở ván.|Loss is the chips you bet minus the chips rounds paid back, counted on the day the round opened.
Tạm ngừng nhận cược để đối chiếu sổ chip.|Betting is paused to reconcile the chip ledger.
Phần thưởng của tài khoản này đang bị khóa.|Rewards for this account are locked.
Liên hệ hỗ trợ.|Contact support.
Phần thưởng này đang tạm dừng.|This reward is paused.
Hôm nay bạn đã nhận đủ mức của phần thưởng này.|You have reached today's limit for this reward.
Hôm nay phần thưởng này đã phát hết mức, mai quay lại nhé.|Today's budget for this reward is used up, come back tomorrow.
Giới hạn là số nguyên từ # trở lên, hoặc để trống.|A limit is a whole number of # or more, or leave it blank.
Chọn thời gian khóa và xác nhận.|Choose a lock period and confirm.
Không thấy người chơi @.|Player @ not found.
Vì vậy Casino Live chỉ kiểm được một phần.|So Casino Live can only be partly verified.
Máy chủ biết trước hạt bí mật, nên có thể tự thêm hạt trước khi khóa cược, hoặc ngắt ván rồi hoàn chip, để chọn kết quả.|The server knows the secret seed in advance, so it could add seeds of its own before betting closes, or abort a round and refund the chips, to choose the result.
Phần kiểm lại không loại trừ được việc đó.|The check cannot rule that out.
Đã mở hạt: kiểm được một phần|Seed revealed: partly verifiable
Gói này vừa đổi điều kiện. Xem lại rồi hãy đăng ký.|The terms of this package have just changed. Check them again before signing up.
Trang đang mở là bản cũ. Tải lại trang rồi đăng ký lại.|The page you have open is out of date. Reload it, then sign up again.
Phiên bản luật|Rules version
Ván này không ghi phiên bản luật.|This round has no recorded rules version.
Khiếu nại ván này|Dispute this round
Ván này đã có yêu cầu số #.|This round already has request number #.
Hãy trả lời thêm trong yêu cầu đó.|Please reply inside that request.
Không có ván này, hoặc ván đã quá hạn giữ.|No such round, or it is past the retention period.
Khiếu nại ván phải chọn loại Khiếu nại ván chơi.|A round dispute must use the request type Dispute a game round.
Lãi lỗ ở ví bàn Live|Live table wallet profit or loss
số dư sau #.|balance after #.
Hôm nay (từ #/#/#)|Today (since #/#/#)
Tuần này (từ #/#/#)|This week (since #/#/#)
Tháng này (từ #/#/#)|This month (since #/#/#)
đã cược # chip|bet # chips
đang lời # chip.|up # chips.
đang thua # chip.|down # chips.
đang lời # chip|up # chips
đang thua # chip|down # chips
chơi khoảng # phút.|played about # minutes.
số cược chỉ có từ ngày #/#/#, các ngày trước không được tính.|bet amounts exist only from #/#/#; earlier days are not counted.
số thua chỉ tính từ ngày #/#/#, các ngày trước máy chủ chưa ghi đủ.|losses are counted only from #/#/#; the server did not record earlier days fully.
áp từ #:#:# #/#/#|applies from #:#:# #/#/#
bỏ giới hạn|remove the limit
Đây là mã khôi phục MỚI, chỉ hiện một lần: hãy chép lại.|This is your NEW recovery code, shown only once: write it down.
Giờ bạn đăng nhập ở sảnh.|You can now log in from the lobby.
Mã phiếu|Ticket code
Chỉ hiện một lần: hãy chép lại.|Shown only once: write it down.
Khi được duyệt, dùng mã này ở ô bên dưới.|Once approved, use this code in the box below.
Nếu tên không đúng thì yêu cầu sẽ không được duyệt.|If the name is wrong the request will not be approved.
Mã khôi phục mới|New recovery code
Gõ mật khẩu để cấp mã mới|Type your password to issue a new code
Cấp mã mới|Issue new code
Đang có # yêu cầu đặt lại mật khẩu cho tài khoản của bạn.|There are # password reset requests for your account.
Không phải bạn gửi thì hủy ngay.|If you did not send it, cancel it now.
Hủy yêu cầu|Cancel request
Mã khôi phục cấp lúc|Recovery code issued at
Đổi mật khẩu thì mã hết hiệu lực, hãy cấp mã mới.|Changing the password voids the code; issue a new one.
Bạn chưa có mã khôi phục.|You have no recovery code yet.
Chỉ hiện một lần: hãy chép lại và cất nơi an toàn.|Shown only once: write it down and keep it safe.
Chúng tôi không bao giờ hỏi mật khẩu hay mã khôi phục của bạn.|We never ask for your password or recovery code.
Tôi còn mã khôi phục|I still have my recovery code
Tên tài khoản|Account name
Tôi mất mã: gửi yêu cầu hỗ trợ|I lost my code: send a support request
Người quản lý xem xét rồi mới duyệt.|A manager reviews it before approving.
Sau khi duyệt còn phải chờ một thời gian.|After approval there is still a waiting period.
Nếu trong lúc đó tài khoản vẫn có người chơi, yêu cầu bị bỏ.|If the account is still being played meanwhile, the request is dropped.
Số điện thoại đã lưu (nếu có)|Saved phone number (if any)
Điều gì chứng tỏ tài khoản là của bạn?|What shows the account is yours?
(tạo khi nào, hay chơi trò gì, số chip khoảng bao nhiêu)|(when it was created, which games you play, roughly how many chips)
Đã được duyệt: dùng mã phiếu|Approved: use your ticket code
Đã hủy.|Cancelled.
Chưa dùng được: yêu cầu chưa được duyệt, còn trong thời gian chờ, đã hết hạn, hoặc thông tin không đúng.|Not usable yet: the request is not approved, still in the waiting period, expired, or the details are wrong.
Mô tả từ # đến # ký tự.|The description must be # to # characters.
Đang có quá nhiều yêu cầu, thử lại sau.|Too many requests are pending, try again later.
Tài khoản đang bị khóa. Mở khóa trước.|The account is locked. Unlock it first.
Đang tính số liệu, đợi một lát rồi tải lại trang.|Calculating the figures; wait a moment and reload.
Trang minh bạch tính quá giờ|The transparency page timed out
# trò đã tự ngừng nhận cược vì trả lệch xa mức công bố:|# games stopped taking bets because payouts are far from the published rate:
# trò trả lệch xa mức công bố:|# games pay far from the published rate:
Chưa đo xong từ lúc mở máy chủ.|Not measured yet since the server started.
Lần đo đầu bắt đầu sau khoảng # phút.|The first measurement starts in about # minutes.
Tỉ lệ vừa đổi, chờ lần đo sau.|The rate just changed; wait for the next measurement.
Đã hơn # giờ chưa đo lại được.|Not re-measured for over # hours.
#/# trò đã đủ ván để xét, không trò nào lệch xa mức công bố.|#/# games have enough rounds to judge; none is far from the published rate.
Chưa trò nào đủ ván để kết luận.|No game has enough rounds to conclude yet.
Nạp giả lập|Simulated deposit
Rút giả lập|Simulated withdrawal
rút giả lập|simulated withdrawal
Nạp, rút giả lập|Simulated deposit and withdrawal
Ngân hàng giả lập (DEV)|Simulated bank (DEV)
Ngân hàng Sao Biển (giả lập)|Starfish Bank (simulated)
Ngân hàng Trăng Vịnh (giả lập)|Bay Moon Bank (simulated)
Ngân hàng Mây Xanh (giả lập)|Blue Cloud Bank (simulated)
Ngân hàng Núi Ngọc (giả lập)|Jade Mountain Bank (simulated)
Ví Đom Đóm (giả lập)|Firefly Wallet (simulated)
Người chơi hủy|Cancelled by player
Giao dịch này đã xử lý rồi.|This transaction has already been processed.
chưa rõ|unknown
Bàn riêng VIP|VIP private table
Rồng Hổ bàn VIP|Dragon Tiger VIP table
Đóng vì khách không trả lời sau # ngày|Closed: no reply from the customer after # days
(hệ thống)|(system)
Bàn này không còn nữa.|This table no longer exists.
Bạn chưa ngồi ở bàn này.|You are not seated at this table.
Không đánh được lá đó (đang nằm trong phỏm đã ăn)|You cannot discard that card (it is in a meld made with a taken card)
Không ăn được lá này|You cannot take this card
Chưa bốc được lúc này|You cannot draw right now
Nước đó không hợp lệ theo luật|That move is not allowed by the rules
Chưa tới lượt ghế của bạn, hoặc lượt đã qua.|It is not your seat's turn yet, or the turn has passed.
Ghế đang để máy tự chơi.|This seat is on auto-play.
Bật "Tự đánh" trước.|Turn on "Auto play" first.
Ván này đã xong.|This round is over.
Chờ người chơi chia ván mới.|Wait for a player to deal a new round.
Các máy trong phòng đã đầy.|All bot seats in the room are taken.
(tự đánh)|(auto play)
Vào bàn (DEV)|Join table (DEV)
(điểm danh đang tạm dừng)|(check-in is paused)
Điểm danh đang tạm dừng|Check-in is paused
Vòng quay đang tạm dừng|The spin wheel is paused
Tập sự|Novice
Giỏi|Strong
Cao thủ|Master
Ngân hàng Sao Biển (giả lập) GIA-#|Starfish Bank (simulated) GIA-#
Ngân hàng Trăng Vịnh (giả lập) GIA-#|Bay Moon Bank (simulated) GIA-#
Ngân hàng Mây Xanh (giả lập) GIA-#|Blue Cloud Bank (simulated) GIA-#
Ngân hàng Núi Ngọc (giả lập) GIA-#|Jade Mountain Bank (simulated) GIA-#
Ví Đom Đóm (giả lập) GIA-#|Firefly Wallet (simulated) GIA-#
Còn phải cược # chip tiền thưởng nữa mới rút được.|You must wager # more bonus chips before you can withdraw.
Đã cược # / # chip theo điều kiện thưởng|Wagered # / # chips toward the bonus requirement
Mỗi ván chỉ tính phần chip thắng hoặc thua thật, tối đa bằng tiền cược.|Each round counts only the chips actually won or lost, up to the amount staked.
Hòa vốn thì không tính.|Break-even rounds do not count.
Riêng bắn cá tính theo tiền đạn.|Fishing games count the cost of the shots instead.
Tuần này đã rút # / # chip|Withdrawn this week: # / # chips
Tháng này đã rút # / # chip|Withdrawn this month: # / # chips
Mỗi tuần rút tối đa # chip.|You can withdraw at most # chips a week.
Mỗi tháng rút tối đa # chip.|You can withdraw at most # chips a month.
Khuyến mãi nạp|Deposit promotions
Khoản nạp # chip nhận được khuyến mãi|Your # chip deposit qualifies for promotions
Không nhận thì khoản nạp này không có điều kiện cược.|If you skip them, this deposit has no wagering requirement.
Nhận khuyến mãi|Claim promotions
Được cộng dồn|Can be combined
Thưởng # chip|Bonus: # chips
Tổng phải cược # chip|Total to wager: # chips
Thưởng #%, nhiều nhất # chip|#% bonus, up to # chips
Nạp từ # chip|Deposit at least # chips
Đến hết ngày|Until the end of
Nạp xong thì chọn khuyến mãi ngay ở trang này, trong # giờ.|After depositing, choose your promotions on this page within # hours.
Khuyến mãi của bạn đang được xem xét.|Your promotions are under review.
Tiền cược tạm chưa tính, lệnh rút chờ người duyệt.|Bets are not counted for now and withdrawals wait for a person to approve them.
Đã cược # / # chip|Wagered # / # chips
Lúc này rút được nhiều nhất # chip|You can withdraw up to # chips right now
Thưởng cao nhất tính trước.|The largest bonus is counted first.
Xong cái nào thì thưởng vào ví và rút được ngay.|Each bonus goes to your wallet once completed and can be withdrawn right away.
Tiền nạp rút được khi xong hết.|The deposit can be withdrawn once everything is completed.
Thắng hay thua đều tính.|Wins and losses both count.
Đặt hai cửa đối nhau chỉ tính phần chênh.|Betting on opposite sides counts only the difference.
Hòa và hoàn cược không tính.|Ties and refunded bets do not count.
Mỗi ván đặt nhiều nhất # chip khi còn điều kiện|At most # chips per round while the requirement is open
Trò không tính|Games that do not count
Trò chỉ tính một phần|Games that count in part
Đã trả thưởng|Bonus paid
Đã bỏ thưởng|Bonus cancelled
Đã nhận khuyến mãi.|Promotions claimed.
Xem tiến độ ở mục Rút.|See your progress in the Withdraw tab.
Chọn ít nhất một khuyến mãi.|Choose at least one promotion.
Không có khoản nạp này.|This deposit does not exist.
Khoản nạp này đã nhận khuyến mãi rồi.|Promotions were already claimed for this deposit.
Khuyến mãi này không còn nhận được.|This promotion is no longer available.
Chỉ nhận khuyến mãi trong # giờ sau khi nạp.|Promotions can only be claimed within # hours of the deposit.
Bạn đang tự khóa đặt cược nên không nhận khuyến mãi được.|You have locked betting yourself, so promotions cannot be claimed.
Khuyến mãi của bạn đang được xem xét, chưa nhận thêm được.|Your promotions are under review, so no more can be claimed yet.
Đã rút chip sau khi nạp nên khoản này không nhận khuyến mãi được.|Chips were withdrawn after this deposit, so it cannot receive promotions.
Số chip còn lại ít hơn khoản nạp nên khoản này không nhận khuyến mãi được.|You have fewer chips left than this deposit, so it cannot receive promotions.
Đang có khuyến mãi nạp: mỗi ván đặt nhiều nhất # chip.|A deposit promotion is active: at most # chips per round.
Đang có khuyến mãi nạp chưa xong: lúc này rút được nhiều nhất # chip.|A deposit promotion is not finished: you can withdraw up to # chips right now.
Phần còn lại rút được khi xong hết điều kiện.|The rest can be withdrawn once every requirement is met.
Máy này đã đủ # người nhận khuyến mãi.|# people have already claimed promotions on this device.
Máy này đã đủ hai người nhận khuyến mãi, nên không nhận thêm được.|This device already has two people who claimed promotions, so no more can be claimed.
Khuyến mãi này đã được nhận trên máy này hoặc bằng số này.|This promotion was already claimed on this device or with this number.
Đã xin gửi mã quá nhiều lần.|Too many codes requested.
Đã thử quá nhiều số điện thoại.|Too many phone numbers tried.
Thử lại sẽ bị cảnh cáo, lần # khóa tài khoản.|Trying again earns a warning; warning # locks the account.
Cảnh cáo lần # trên #.|Warning # of #.
Tài khoản bị khóa vì lạm dụng khuyến mãi.|Account locked for promotion abuse.
Thưởng đã bị bỏ vì bào khuyến mãi.|The bonus was cancelled for promotion abuse.
Lần # khóa tài khoản.|Warning # locks the account.
Khuyến mãi chưa mở vì chưa có dịch vụ gửi mã xác minh.|Promotions are not open yet because there is no service to send verification codes.
Cần xác minh số điện thoại trước khi nhận khuyến mãi.|Verify your phone number before claiming promotions.
Đợi # giây rồi xin mã khác.|Wait # seconds before requesting another code.
Số này đã nhận quá nhiều mã hôm nay.|This number has received too many codes today.
Thử lại ngày mai.|Try again tomorrow.
Chưa gửi được mã.|The code could not be sent.
Mã không đúng hoặc đã hết hạn.|The code is wrong or has expired.
Số này đang dùng cho tài khoản khác.|This number is in use by another account.
Gửi mã|Send code
Mã xác minh|Verification code
Xác minh|Verify
Đã gửi mã.|Code sent.
Mã giả lập, không gửi tin nhắn nào|Simulated code, no message is sent
Đã xác minh số điện thoại.|Phone number verified.
Xem chi tiết|View details
Từ #/#/# đến #/#/#|From #/#/# to #/#/#
Tết Tây|New Year
Chúc mừng năm mới! Chúc bạn một năm bình an và nhiều niềm vui.|Happy New Year! Wishing you a peaceful and joyful year.
Tết Nguyên Đán|Lunar New Year
Cung chúc tân xuân! Chúc bạn và gia đình an khang thịnh vượng.|Happy Lunar New Year! Wishing you and your family health and prosperity.
Ngày Thống nhất #/#|Reunification Day #/#
Mừng ngày Thống nhất. Chúc bạn kỳ nghỉ lễ thư thái.|Happy Reunification Day. Enjoy a relaxing holiday.
Quốc tế Lao động #/#|Labour Day #/#
Mừng ngày Quốc tế Lao động. Nghỉ ngơi xứng đáng nhé.|Happy Labour Day. You have earned your rest.
Quốc khánh #/#|National Day #/#
Mừng Quốc khánh. Chúc bạn một kỳ nghỉ rực rỡ.|Happy National Day. Have a splendid holiday.
Tết Trung Thu|Mid-Autumn Festival
Trăng tròn đêm hội. Chúc bạn một mùa Trung Thu ấm áp.|A full moon for the festival. Wishing you a warm Mid-Autumn.
Giáng Sinh|Christmas
Giáng Sinh an lành! Chúc bạn một đêm đông ấm cúng.|Merry Christmas! Wishing you a cosy winter night.
Ngày sinh|Date of birth
Chỉ dùng để xét đủ # tuổi, không lưu lại.|Only used to check that you are # or older; it is not saved.
Nhập ngày sinh của bạn để đăng ký.|Enter your date of birth to sign up.
Bạn chưa đủ # tuổi nên chưa đăng ký được.|You are not yet #, so you cannot sign up.
Trang chưa phục vụ ở nước của bạn.|This site is not yet available in your country.
# - #k chip|# - #k chips
# - #tr chip|# - #M chips
#k - #k chip|#k - #k chips
#k - #tr chip|#k - #M chips
#k - #tỷ chip|#k - #B chips
#tr - #tr chip|#M - #M chips
#tr - #tỷ chip|#M - #B chips
-# USD giả lập|-# simulated USD
+# USD giả lập|+# simulated USD
Thời hạn tự khóa|Self-exclusion length
Cam kết ván tới|Next round's commitment
Không chép được|Could not copy
Máy này đã có hai tài khoản bị khóa vì bào khuyến mãi, nên không nhận được khuyến mãi.|Two accounts on this device have been locked for promotion abuse, so promotions cannot be claimed on it.
Bản này đang tắt xác minh số điện thoại.|Phone verification is turned off in this version.
Nội dung chuyển khoản (mã lệnh)|Transfer note (order code)
Nhận # chip khi tiền về đúng số tiền, đúng mã và đúng tài khoản.|You get # chips once the money arrives with the right amount, code and account.
Ghi đúng số tiền và đúng mã, không thêm chữ nào khác. Sai một chỗ thì lệnh thành cần xem tay.|Enter the exact amount and code and nothing else. One mistake makes the order need manual review.
Trạng thái:|Status:
Hết hạn lúc|Expires at
Lệnh vẫn còn khi bạn đi chơi tiếp; mở lại được ở mục Nạp, rút và VIP.|The order stays open if you go back to play; reopen it from Deposit, withdraw and VIP.
Đừng chuyển tiền vào lệnh này nữa.|Do not send any more money for this order.
‹ Về nạp, rút|‹ Back to deposit and withdraw
Hãy tự chép.|Copy it yourself.
Tiền đã về. Đang quay về trang nạp.|Money has arrived. Going back to the deposit page.
Đã hủy lệnh.|Order cancelled.
Không có lệnh nạp này.|No such deposit order.
Chọn ngân hàng giả lập đang nhận.|Choose a simulated bank that is accepting deposits.
Mỗi lần nạp từ # đ đến # đ.|Each deposit must be from # VND to # VND.
Đang có # lệnh nạp chưa xong. Chuyển tiền hoặc hủy bớt rồi nạp tiếp.|You already have # unfinished deposit orders. Transfer or cancel some before depositing again.
Ngân hàng này chưa có tài khoản nhận đang bật.|This bank has no account open for deposits.
Chưa tạo được mã lệnh, thử lại.|Could not create the order code, try again.
Lệnh này không còn chờ chuyển tiền.|This order is no longer waiting for a transfer.
Lệnh nạp này đã cộng rồi.|This deposit order was already credited.
Lệnh nạp này đã hủy.|This deposit order was cancelled.
Lệnh nạp này đã hết hạn.|This deposit order has expired.
Lệnh này của người khác.|This order belongs to someone else.
Chuyển sai tài khoản nhận của lệnh.|Sent to the wrong account for this order.
Số tiền khác số tiền của lệnh.|The amount differs from the order.
Chỉ ghi tên tài khoản, không có mã lệnh.|Only the account name was written, with no order code.
Chờ chuyển tiền|Waiting for transfer
Hết hạn|Expired
# chip = # đ. Chọn mức nạp và ngân hàng, bấm Nạp để xem số tài khoản và mã chuyển khoản.|# chip = # VND. Pick an amount and a bank, then press Deposit to see the account and transfer code.
Lệnh có hiệu lực # giờ.|The order is valid for # hours.
# đ · # chip|# VND · # chips
Lập lúc|Created
Chuyển lúc|Transferred at
Mở trang chờ chuyển tiền|Open the waiting page
Đã nhận tiền. Chip đã vào ví (giả lập).|Money received. Chips added to the wallet (simulated).
Đã điền theo lệnh nạp. Bấm Chuyển để gửi giả lập.|Filled in from the deposit order. Press Transfer to send (simulated).
Khoản này đã gửi từ trước, không chuyển thêm.|This transfer was already sent; nothing more was sent.
Tra cứu người chơi|Look up a player
Mã số hoặc tên người chơi|Player number or name
Lệnh nạp|Deposit order
Tổng nạp: #|Total deposits: #
Chưa có lệnh nạp nào.|No deposit orders yet.
Lệnh nạp này đã được cộng rồi, khoản chuyển thêm chờ nhân viên xem.|This deposit order was already credited. The extra transfer awaits staff review.
Lệnh nạp đã bị hủy.|This deposit order was cancelled.
Lệnh nạp đã hết hạn.|This deposit order has expired.
Lệnh nạp này thuộc người chơi khác.|This deposit order belongs to another player.
Chuyển vào tài khoản khác với tài khoản của lệnh nạp.|The transfer went to a different account from the deposit order.
Số tiền khác với số tiền của lệnh nạp.|The amount differs from the deposit order.
Chỉ có tên người nhận, không có mã lệnh nạp.|Only the recipient name was given, without a deposit order code.
Chưa có giao dịch nạp nào.|No deposit transactions yet.
Trở về|Back
Ván đang dở giữ mức trả mặc định của trò, như lúc mở ván.|Your round in progress keeps the default payout rate of this game, as when it started.
Ván đang dở giữ tỉ lệ trả lúc mở ván: khoảng #%.|Your round in progress keeps the payout rate from when it started: about #%.
Ván đang dở giữ tỉ lệ trả lúc mở ván: khoảng #% mỗi bước.|Your round in progress keeps the payout rate from when it started: about #% per step.
Ván sau theo tỉ lệ chung của trò.|The next round follows the general rate of this game.
Ván sau theo tỉ lệ chung của trò: khoảng #%.|The next round follows the general rate of this game: about #%.
Ván sau theo tỉ lệ chung của trò: khoảng #% mỗi bước.|The next round follows the general rate of this game: about #% per step.
Ván sau theo tỉ lệ trả của bạn.|The next round follows your own payout rate.
Mức phế của bạn ở trò này: #% trên chip thắng, mức chung của trò là #%.|Your rake in this game: #% of chips won; the general rake of this game is #%.
Mức phế của bạn ở trò này: #% trên chip thắng, mức chung của trò là #% (tăng # điểm vì bạn đang nhận khuyến mãi nạp).|Your rake in this game: #% of chips won; the general rake of this game is #% (# points higher because you are on a deposit offer).
Mức phế của bạn ở trò này: #% trên chip thắng, mức chung của trò là #% (giảm # điểm vì bạn đang nhận khuyến mãi nạp).|Your rake in this game: #% of chips won; the general rake of this game is #% (# points lower because you are on a deposit offer).
Ván đang dở giữ mức phế lúc mở ván: #% trên chip thắng.|Your round in progress keeps the rake from when it started: #% of chips won.
Ván sau theo mức phế chung của trò: #% trên chip thắng.|The next round follows the general rake of this game: #% of chips won.
Ván sau theo mức phế của bạn.|The next round follows your own rake.
Mức phế lúc mở ván: #% trên chip thắng.|Rake when the round opened: #% of chips won.
Mức phế của bạn ở trò này: #% trên chip thắng.|Your rake in this game: #% of chips won.
Chỉ áp cho tài khoản của bạn.|Applies to your account only.
Tỉ lệ trả thật của bạn ở trò này: khoảng #%.|Your actual payout rate in this game: about #%.
Tỉ lệ trả thật của bạn ở trò này: khoảng #% (giảm # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% (# points lower because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #% (tăng # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% (# points higher because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #%, tỉ lệ chung của trò là #%.|Your actual payout rate in this game: about #%, the general rate of this game is #%.
Tỉ lệ trả thật của bạn ở trò này: khoảng #%, tỉ lệ chung của trò là #% (giảm # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #%, the general rate of this game is #% (# points lower because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #%, tỉ lệ chung của trò là #% (tăng # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #%, the general rate of this game is #% (# points higher because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước.|Your actual payout rate in this game: about #% per step.
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước (giảm # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% per step (# points lower because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước (tăng # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% per step (# points higher because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước, tỉ lệ chung của trò là #%.|Your actual payout rate in this game: about #% per step, the general rate of this game is #%.
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước, tỉ lệ chung của trò là #% (giảm # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% per step, the general rate of this game is #% (# points lower because you are on a deposit offer).
Tỉ lệ trả thật của bạn ở trò này: khoảng #% mỗi bước, tỉ lệ chung của trò là #% (tăng # điểm vì bạn đang nhận khuyến mãi nạp).|Your actual payout rate in this game: about #% per step, the general rate of this game is #% (# points higher because you are on a deposit offer).
Thấp hơn mức chung (từ #% đến #% tùy cửa) vì bạn đang nhận khuyến mãi nạp.|Lower than the general rate (#% to #% depending on the bet) because you are on a deposit offer.
Cao hơn mức chung (từ #% đến #% tùy cửa) vì bạn đang nhận khuyến mãi nạp.|Higher than the general rate (#% to #% depending on the bet) because you are on a deposit offer.
Thấp hơn mức chung (từ #% đến #% tùy loài) vì bạn đang nhận khuyến mãi nạp.|Lower than the general rate (#% to #% depending on the species) because you are on a deposit offer.
Cao hơn mức chung (từ #% đến #% tùy loài) vì bạn đang nhận khuyến mãi nạp.|Higher than the general rate (#% to #% depending on the species) because you are on a deposit offer.
Thấp hơn mức chung (khoảng #%) vì bạn đang nhận khuyến mãi nạp.|Lower than the general rate (about #%) because you are on a deposit offer.
Cao hơn mức chung (khoảng #%) vì bạn đang nhận khuyến mãi nạp.|Higher than the general rate (about #%) because you are on a deposit offer.
Tỉ lệ trả thật của bạn ở trò này: từ # đến #% tùy loài.|Your actual payout rate in this game: # to #% depending on the species.
Tỉ lệ trả thật của bạn ở trò này: từ # đến #%.|Your actual payout rate in this game: # to #%.
Chat trong trò này|Chat for this game
Chat trò này|Game chat
Đóng chat|Close chat
Tin nhắn|Message
Nhắn gì đó…|Say something…
Gửi|Send
Đăng nhập để chat.|Log in to chat.
Chưa gửi được.|Message not sent.
Bạn đang bị cấm chat.|You are banned from chat.
Tin nhắn từ # đến # ký tự.|Messages are # to # characters.
Đang gửi cược…|Sending your bet…
Đã đặt # chip.|Bet # chips.
Đợi mở.|Waiting for the result.
Đã xóa cược|Bet cleared
Đang chơi một mình.|Playing solo.
Đăng nhập để vào bàn chung.|Log in to join the shared table.
Nổ hũ #/#|Jackpot #/#
đang xem|watching
Đặt cược #s|Place bets #s
Bàn tạm đóng|Table closed for now
Sắp mở ván|Next round soon
Số chip mỗi lần chạm|Chips per tap
Lại|Repeat
Đặt lại như ván trước|Repeat last round's bet
Bàn của @|@'s tables
Chưa nối nhà cung cấp nào.|No provider is connected yet.
Mục này dành cho bàn trực tiếp của nhà cung cấp bên ngoài.|This section is for live tables from outside providers.
Rồng Hổ, Baccarat, Sicbo, Xóc Đĩa, Bánh Xe Vịnh, Tài Xỉu, Bầu Cua, Đua Thú và Lô Tô của sảnh đã là bàn chung.|The lobby's Dragon Tiger, Baccarat, Sicbo, Coin Shake, Bay Roulette, Big Small, Gourd Crab, Animal Race and Lotto are already shared tables.
Thứ hạng do máy chủ rút sau khi khóa cược, đường đua chỉ diễn lại.|The server draws the finishing order after betting closes; the track only replays it.
Một tờ|One ticket
Tờ này kinh ở bi thứ #|This ticket wins on ball #
Tờ này chưa kinh|This ticket has not won yet
Đặt thêm tờ này|Add to this ticket
Đặt tờ này|Bet on this ticket
Bàn chung trả theo tỉ lệ chung của trò cho mọi người, không áp tỉ lệ riêng hay mức đổi vì khuyến mãi của bạn.|Shared tables pay everyone at the game's common rate; your personal rate or any change due to your promotion does not apply.
Mỗi ván chỉ đặt một bên, Tài hoặc Xỉu.|Only one side per round: Big or Small.
Bấm Xóa đặt để đổi bên.|Tap Clear bets to switch sides.
Mỗi ván chỉ một tờ.|Only one ticket per round.
Bấm Xóa đặt để đổi tờ.|Tap Clear bets to change ticket.
Bàn #|Table #
Bàn #k|Table #k
Bàn #tr|Table #M
Mỗi lá #k|#k per card
Giá một lá|Price per card
Về nhất nhận|First place wins
Mỗi ván bốn nhà cùng góp #, về nhất nhận # chip.|Each round all four seats put in #, and first place wins # chips.
Ván có từ hai người thật trở lên không tính vào điều kiện cược của khuyến mãi và nhiệm vụ.|Rounds with two or more real players do not count toward promotion wagering or missions.
Người thật cùng mức ngồi chung bàn.|Real players at the same stake share a table.
Ghế trống có đối thủ tự động ngồi, nhường chỗ khi có người vào.|Automated opponents fill empty seats and give them up when someone joins.
Rời bàn, mất mạng hay hết giờ thì lượt được đánh tự động, chip của ván vẫn tính như thường.|If you leave, disconnect or run out of time, your turns are played automatically and the round's chips count as usual.
Ván đầu của bàn thì rút ngẫu nhiên người đi đầu, các ván sau người nhất đi đầu.|The first round at a table picks the starter at random; after that the previous winner starts.
Đánh tự động|Auto play
Đang đi…|Playing…
Sẵn sàng|Ready
Bạn vào ván sau, đang xem bàn này.|You join next round; you are watching this table.
Đợi @ xét báo Sâm|Waiting for @ to decide on calling Sam
Đợi chia bài|Waiting for the deal
Bấm Ván mới để chơi tiếp|Tap New round to keep playing
Đã sẵn sàng|You are ready
Rời bàn|Leave table
Rời bàn?|Leave the table?
Ván này được đánh tự động, chip đặt vẫn tính.|This round will be played automatically and your bet still counts.
Bàn chung nhiều người|Shared multiplayer table
Chọn mức rồi vào bàn|Pick a stake, then join
Vào bàn|Join table
Chơi bàn riêng|Play a private table
Bàn chung mức #|Shared table, stake #
Bàn chung mức #k|Shared table, stake #k
Bàn chung mức #tr|Shared table, stake #M
Về nhất nhận #|First place wins #
Điểm lẻ|Deadwood points
Đặt #k|Bet #k
Đặt #tr|Bet #M
còn #s|#s left
Bạn đã đứng dậy vì chưa sẵn sàng khi chia bài.|You were stood up because you were not ready at the deal.
Tài khoản đang bị khóa.|This account is locked.
Không đủ chip cho mức bàn này.|Not enough chips for this table stake.
Bạn đã đứng dậy vì ngồi lâu không chơi.|You were stood up for sitting idle too long.
Ván bị ngắt, chip đặt đã được hoàn.|The round was interrupted and your bet was refunded.
Trò này chưa có phòng chung.|This game has no shared room yet.
Bạn không còn ở bàn này.|You are no longer at this table.
Mức bàn không có trong sảnh.|That table stake is not in the lobby.
Ván của bạn đang chơi nốt, đợi xong rồi vào lại.|Your round is still finishing; rejoin once it ends.
Ván đang chơi, xong rồi hãy đổi bàn.|A round is in progress; change tables after it ends.
Đang đầy bàn|All tables are full
Hạt hoặc cam kết không hợp lệ.|Invalid seed or commitment.
Chưa tới lượt bạn.|It is not your turn yet.
Bạn còn ván ở bàn chung.|You still have a round at a shared table.
Đợi ván xong rồi xóa.|Wait until it ends, then delete.
Các con số trên đo khi đấu với ba ghế tự động.|The figures above were measured against three automated seats.
Hết giờ hay mất mạng lúc đang hỏi thì tính là không báo Sâm.|Running out of time or disconnecting while being asked counts as not calling Sam.
Báo Sâm: trước lá đầu, hỏi lần lượt từng người thật tính từ ghế đi đầu, rồi tới các ghế tự động, ghế nào cũng chỉ nhìn bài của mình mà quyết.|Calling Sam: before the first card, real players are asked in turn starting from the leading seat, then the automated seats; each seat decides looking only at its own cards.
Bàn chung nhiều người cũng gộp hạt như Casino Live, nên cũng chỉ kiểm được một phần.|Shared multiplayer tables combine seeds like Casino Live, so they can also only be partly verified.
Hạt chỉ mở khi ván xong, lúc cả bàn đã lật bài.|The seed is revealed only when the round is over, after all cards are shown.
Ván bị ngắt: đã hoàn chip, không mở hạt|Round interrupted: chips refunded, seed not revealed
Mức trả lúc mở ván: mức riêng của bạn #%.|Payout level when the round opened: your personal rate #%.
Bàn chung bốn ghế, đánh số từ # tới #.|Shared table with four seats, numbered # to #.
Bạn ngồi ghế #.|You sat in seat #.
Biên lai không ghi tên người chơi khác.|The receipt does not list other players' names.
Ở phòng chơi chung, chỉ tính ván có đúng một người chơi thật.|In shared rooms, only rounds with exactly one real player are counted.
Ván có từ hai người thật thì chip chạy giữa họ với nhau nên không tính.|Rounds with two or more real players move chips between those players, so they are not counted.
vừa đánh @|plays @
vừa đánh @ và hạ bài|plays @ and melds
vừa bỏ lượt|passes
vừa bốc nọc|draws
vừa bốc nọc và ù|draws and has a full meld
vừa ăn @|takes @
vừa ăn @ và ù|takes @ and has a full meld
ù!|has a full meld!
về nhất|comes first
vừa đánh|plays
vào ván sau|joins next round
Tới lượt|Turn
Đang xét báo Sâm|Deciding whether to call Sam
Không báo thì bạn đi trước|If you do not call, you play first
Không báo thì người đi trước là|If you do not call, the first to play is
Chặn được Sâm|Beat the Sam call
Người báo Sâm|Sam caller
Báo Sâm thành công|Sam call went through
Ghế tự động về nhất: hoàn chip|An automated seat came first: chips refunded
vừa báo Sâm|calls Sam
vừa không báo Sâm|does not call Sam
vừa úp bài|folds
vừa theo gà|calls
vừa xem bài|checks
vừa tố|raises
Xem bài|Check
Ngồi ngoài|Sitting out
thắng ván|wins the hand
Đến lượt bạn|Your turn
Bàn có từ hai người thật: người thật chỉ ăn chip của nhau, ghế tự động không góp cũng không thu.|Tables with two or more real players: real players win chips only from each other; automated seats neither pay in nor collect.
Ghế tự động về nhất thì hoàn chip cho mọi người.|If an automated seat comes first, everyone's chips are refunded.
Người thật về nhất nhận phần góp của người thật, trừ #% phế.|A real player who comes first takes what the real players put in, less a #% rake.
Người thật về nhất thu phần thua của người thật khác, trừ #% phế.|A real player who comes first collects what the other real players lose, less a #% rake.
Mỗi lá chưa ra mất #/# mức; người khác báo Sâm trọn lọt hay mình báo hỏng thì mất cả mức.|Each card left costs #/# of the stake; if another player's Sam call goes through or your own call fails, you lose the whole stake.
Báo Sâm: đi trước, ra hết bài mà không ai chặn được thì ăn cả mức của người thật khác, bị chặn là thua.|Calling Sam: you lead, and if nobody beats you before you run out of cards you win the full stake of the other real players; if you are beaten, you lose.
Bàn có từ hai người thật: chỉ người thật được chia bài, ghế tự động ngồi ngoài.|Tables with two or more real players: only real players are dealt in; automated seats sit out.
Đi vòng từ người thắng ván trước: úp, theo bằng mức đang tố (chưa ai tố thì xem bài, không mất thêm) hoặc tố thêm # mức.|Play goes round from the last winner: fold, call the current raise (if nobody has raised you check for free), or raise by # stake.
Mỗi người đặt nhiều nhất # mức một ván.|Each player bets at most # stakes per hand.
Chỉ còn một người chưa úp thì người đó ăn gà.|If only one player has not folded, that player takes the pot.
Bàn một người thật chơi như bàn riêng: bạn chọn trước (theo thêm # mức, tố thêm # mức), ba ghế tự động theo hoặc úp.|A table with one real player plays like the private table: you choose first (call adds # stake, raise adds # stakes), then the three automated seats call or fold.
Giữ trước # mức, cược bao nhiêu tính bấy nhiêu, phần dư trả lại khi xong ván.|# stakes are held in advance; only what you bet counts, and the rest is returned after the hand.
Hết giờ hay mất mạng: không phải thêm chip thì xem bài, phải thêm thì úp.|If time runs out or you disconnect, you check when no more chips are needed, otherwise you fold.
`;
// Cau co ten nguoi (chat, phong chung, ban chung): tieng Anh khong dung khoa @ nen them mau, dat truoc mau "bao Sam" cua g/en.js
// La bai, nuoc di dung sau ten nguoi (ten nam rieng trong data-goc, dev/phong-web.js): chi nhan dung ten la bai
const LA_BAI = '(?:(?:đôi|ba con|tứ quý|sảnh) [2-9AJQK0-9♠♣♦♥-]+|\\d+ đôi thông|đôi thông|(?:10|[2-9AJQK])[♠♣♦♥])';
EN_MAU.unshift([new RegExp(`^vừa đánh (${LA_BAI})( và hạ bài)?(\\.?)$`), (_, a, h, c) => `plays ${enBai(a)}${h ? ' and melds' : ''}${c}`],
  [new RegExp(`^vừa ăn (${LA_BAI})( và ù)?(\\.?)$`), (_, a, u, c) => `takes ${a}${u ? ' and has a full meld' : ''}${c}`],
  [new RegExp(`^${LA_BAI}$`), a => enBai(a)]);
EN_MAU.unshift([/^Đợi (.+) xét báo Sâm$/, (_, a) => `Waiting for ${enDich(a)} to decide on calling Sam`], [/^Bàn của (.+)$/, (_, a) => `${a}'s tables`]);
for (const l of VH_TU.trim().split('\n')) { const i = l.indexOf('|'); if (!enMap.has(l.slice(0, i))) enMap.set(l.slice(0, i), l.slice(i + 1)); } // tep g/ngu<ma>.js co the da nap truoc
// g/en.js da dich trang truoc khi co cac dong tren: quet lai chu co san (tieng Anh; ngon ngu khac quet sau khi nap xong tep)
if (NGU === 'en') {
  const d = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (d.nextNode()) { const n = d.currentNode, v = n.parentElement.closest('[data-goc], script, style') ? n.data : enDich(n.data); if (v !== n.data) n.data = v; }
  window.enThieu = new Set();
}
