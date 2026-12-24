# Trò còn thiếu và thứ tự làm

Đang có 42 trò (`config.js`). Trong 15 trò ở bảng cuối, còn thiếu ba: Sâm Lốc, Mậu Binh, Săn Thủy Quái. Danh sách dưới dựa vào repo và hiểu biết chung, chưa đối chiếu từng trò trên trang tham khảo.

Trang có "cả trăm trò" thường đếm nhiều trò quay và bắn cá chỉ khác chủ đề, do nhiều hãng cung cấp. OmegaVI nên làm ít bộ máy, mỗi bộ máy vài chủ đề.

## Luật chung
- **Dân gian/chung:** luật chơi dùng được. Vẫn tự đặt tên khi cần, tự vẽ hình, tự làm âm thanh.
- **Thương hiệu của hãng:** không chép tên, nhân vật, hình, âm thanh, bố cục màn hình đặc trưng. Được làm cùng thể loại bằng thiết kế riêng.
- Giữ đúng `PLAN.md`: chỉ chip/điểm, không nạp rút đổi thưởng, không cược thể thao thật.
- Trước khi đưa lên store hoặc phát hành ở Việt Nam: kiểm tra quy định về trò mô phỏng đánh bạc và trò dùng lá bài (chưa xác minh trong tài liệu này).

## Còn thiếu theo nhóm (dân gian/chung)
| Nhóm | Trò còn thiếu |
|---|---|
| Bài lá | Mậu Binh (Xập Xám), Sâm Lốc, Cát Tê, Poker Texas, Solitaire |
| Xúc xắc | Đổ xí ngầu 5 viên, Craps, Cờ Cá Ngựa, Ba Xúc Xắc đoán mặt kiểu khác |
| Quay hình | Gom cụm, giữ biểu tượng quay lại |
| Bắn cá | Phòng boss, biển sâu, săn theo nhiệm vụ, đấu điểm |
| Arcade | Đẩy Xu, Đập Chuột, Gắp Thú, Đá Luân Lưu ảo |
| Xổ số/số | Bingo, Số Đuôi, Quay Lồng Cầu |
| Bàn/bánh xe | Tứ Sắc, Cờ Tướng, Cờ Úp, Cờ Caro, Domino, Mạt Chược |

Đã có bản tương đương, không làm lại: dò mìn (Đảo Kho Báu), bay rồi rút (Diều Gặp Gió), thả bi (Thả Bi).

## Thương hiệu của hãng khác (không chép)
| Tên thấy trên các trang | Cùng thể loại, làm bằng tên riêng |
|---|---|
| Ocean King; các trò bắn cá của JILI và hãng khác | bắn cá trùm lớn |
| Aviator, Spaceman | bay rồi rút |
| Sweet Bonanza, Gates of Olympus | gom cụm, nổ dây |
| Mahjong Ways, Fortune Tiger | quay hình chủ đề Á Đông |
| Super Ace, Money Coming | quay hình lá bài, quay số tiền |
| Crazy Time, Lightning Roulette, Monopoly Live | vòng quay, bánh xe có hệ số |
| Starburst, Book of Dead | quay hình chủ đề đá quý, khảo cổ |
| Plinko, Yahtzee, UNO, Monopoly, Tetris | chỉ làm thể loại, không dùng tên |

Bảng này theo hiểu biết chung; trước khi đặt tên trò mới nên tra nhãn hiệu.

## 15 trò làm trước
Độ khó: **Dễ** = chủ yếu đổi luật nhỏ và hình; **Vừa** = thêm luật, hoạt cảnh mới; **Khó** = máy chơi cùng phải biết tính, hoặc bộ máy mới. Hình đẹp ngang mức trang tham khảo là phần việc riêng, chưa tính vào độ khó.

| # | Trò (tên tạm) | Nhóm | Độ khó | Tái dùng |
|---|---|---|---|---|
| 1 | Săn Thủy Quái: cá to, trùm, nâng cấp súng | Bắn cá | Vừa | `g/luoi.js/.css` (`LU_FISH`, `luCannon`, `LU_BETS`) |
| 2 | **(Xong)** Thần Tài 3x3 | Quay hình | Dễ | `PLAY.ruong` trong `mini.js` |
| 3 | **(Xong)** Vườn Trái Ngọt (nổ dây) | Quay hình | Vừa | `g/slot.js` (`SL_TT`, `slTtRound`, `slDrop`) |
| 4 | **(Xong)** Kho Ngọc Cổ (5x3) | Quay hình | Dễ | `g/slot.js` (`SL_DL`, `slDlRound`) |
| 5 | **(Xong)** Tiến Lên đếm lá | Bài lá | Dễ | `g/tienlen.js` |
| 6 | Sâm Lốc | Bài lá | Vừa | `g/tienlen.js` (`tlType`, `tlBeats`, máy chơi) |
| 7 | **(Xong)** Bài Cào | Bài lá | Dễ | `games.js` (`deck`, `cardSvg`) |
| 8 | Mậu Binh | Bài lá | Khó | `mini.js` (`pkRank`), bàn 4 người từ `g/phom.js` |
| 9 | **(Xong)** Liêng | Bài lá | Khó | `games.js` (`deck`), máy chơi từ `g/phom.js` |
| 10 | **(Xong)** Vòng Quay May Mắn | Bánh xe | Dễ | `g/ban.js` (`bnWheelSvg`, `bnBind`) |
| 11 | **(Xong)** Lô Tô | Xổ số | Vừa | `g/so.js` (phần Keno: `knDraw`, lồng cầu) |
| 12 | **(Xong)** Poker rút đổi bài | Bài lá | Dễ | `PLAY.poker`, `pkRank` trong `mini.js` |
| 13 | **(Xong)** Leo Tháp | Arcade | Dễ | `PLAY.thuyen`, `tvMul` trong `mini.js` |
| 14 | **(Xong)** Cào Thẻ | Arcade | Dễ | `games.js` (`pay`, `settle`); phần cào làm mới bằng canvas |
| 15 | **(Xong)** Đua Thú ảo | Arcade | Vừa | cửa đặt từ `g/ban.js`; đường đua làm mới |

Đã xong 12 trò. Còn ba: Săn Thủy Quái (1), Sâm Lốc (6, đã làm thử nhưng chưa đưa vào game vì người chơi giỏi gần hòa với máy, chờ chủ dự án quyết) và Mậu Binh (8). Tổng hiện nay: 42 trò.

## Mỗi trò mới phải đụng
- Thêm vào `GAMES` (`config.js`), ảnh ô trò (`ART`), `index.html` nếu có file mới, âm thanh `g/audio.js`, chữ tiếng Anh `g/en.js`.
- Thêm kiểm thử trong `test/`; trò với nhà cái giữ tỉ lệ trả 94-97%.
- Các file chung do một người giữ để làm song song không đè nhau (xem `PLAN.md`).
