# Phân tích trò bắn cá: họ làm gì, mình thiếu gì

Nguồn: ảnh chụp và khung hình quay từ các trò bắn cá thương mại (chỉ để học cách thiết kế). Mọi hình trong OmegaVI đều tự dựng, không cắt, không đồ lại, không dùng tên hay nhân vật của họ. Số đo dưới đây ước lượng từ ảnh.

Độ ưu tiên: **A** thấy ngay trong 5 giây đầu, **B** thấy khi chơi vài phút, **C** làm sau. Trạng thái ghi theo lần làm này.

## Tóm tắt

Ba thứ tạo cảm giác "game xịn" theo thứ tự tác động:

1. **Cá nổi trên nền.** Nền của họ tối và nhạt màu, cá rực và có nét tối bao quanh. Nền của mình từng xanh rực ngang cá nên cá chìm.
2. **Cá trông như được vẽ.** Hoa văn, nếp, khe tối nằm sẵn trong hình; ít đốm bóng. Cá của mình từng bóng đều nên giống đồ nhựa.
3. **Bắn có hồi đáp.** Lửa đầu nòng, lưới sáng, cá đỏ lên, xu bay thành chuỗi về súng. Mình từng chỉ có vòng lưới mảnh và vài đồng xu phẳng.

## 1. Chất liệu và nét vẽ cá (A)

- **Họ:** hoa văn vẽ tay, mảng giáp, vằn, khe tối giữa các mảng. Màu chuyển từ ấm ở chỗ sáng sang lạnh hoặc nâu ở chỗ khuất. Điểm sáng là nét vẽ, không phải phản chiếu. Cá vàng có ba tông: kem ở gờ, vàng ở thân, nâu ở rãnh.
- **Mình thiếu:** lớp phủ bóng dày, thân một màu chuyển đều.
- **Sửa:** bỏ gần hết lớp phủ bóng, tăng độ nhám; thêm vệt cọ sáng ấm / tối lạnh vào hoa văn; mặt nghiêng khỏi máy quay thì sẫm lại như nét mực. *Đã làm.*

## 2. Mắt (A)

- **Họ:** mắt to, mí dày, viền mi đen, con ngươi lớn, một đốm sáng to và một đốm nhỏ. Cá dữ có mí chéo xuống mũi.
- **Mình thiếu:** mí là chỏm cầu trơn, nhìn như dán lên.
- **Sửa:** mí tô chuyển màu, mép dưới có viền mi đen. *Đã làm.* Mắt cá mập còn nhỏ so với đầu.

## 3. Vây (A)

- **Họ:** vây lớn, dài 30 đến 50% thân; hai hay ba tông; mép rách hoặc lượn; tia vây tối.
- **Mình thiếu:** hình vây đã lớn, nhưng tia mờ.
- **Sửa:** giữ dáng vây, bỏ bóng, để tia nổi rõ. *Đã làm.*

## 4. Viền và bóng đổ (A)

- **Họ:** cá thường viền tối mảnh; cá trùm viền sáng và quầng màu. Con nào cũng có bóng mềm lệch xuống phải, nên cá như bơi phía trên đáy biển.
- **Mình thiếu:** viền tối quá nhạt.
- **Sửa:** tăng độ dày và độ đậm viền. Bóng đổ đã có từ vòng trước. *Đã làm.*

## 5. Màu (A)

- **Họ:** mỗi loài một cặp màu tương phản, nhận ra được từ xa: đỏ với kem, xanh với vàng, tím với cam. Cá trùm gần như luôn là vàng kim.
- **Mình thiếu:** nhiều loài cùng tông xanh dương, chìm vào nước.
- **Hướng mới (chủ dự án chốt 24/12/2026, thay hướng "tối, tả thực" về màu):** cá sặc sỡ, bão hòa cao; mỗi loài một cặp màu tương phản, viền tối, nhận ra từ xa. Giữ dáng và giải phẫu đang có.
- **Sửa:** `assets/generated/nguon/mauca.py` tô lại cả năm vùng, bảng cặp màu từng loài nằm đầu tệp; nền giữ trầm để không tranh màu. *Đã làm.*

## 6. Cỡ cá (A)

| Nhóm | Họ (phần trăm chiều ngang màn) | Mình trên màn ngang |
| --- | --- | --- |
| Nhỏ | khoảng 5% | 6 đến 9% |
| Vừa | 8 đến 19% | 10 đến 17% |
| Lớn | 25 đến 30% | 24 đến 28% |
| Trùm | khoảng 37% | rồng dài khoảng 45% |

Cỡ đã sát, không cần đổi.

## 7. Số loài (B)

- **Họ:** hơn 20 loài mỗi trò, cộng cá đặc biệt (vòng xoáy, bom, cá may mắn, sét).
- **Mình thiếu:** 10 loài.
- **Sửa:** thêm hình thay thế trong cùng bậc hệ số, để bảng hệ số không đổi. Cá đặc biệt làm đổi luật chơi nên **không** thêm khi chủ dự án chưa quyết.

## 8. Đàn, mật độ, đường bơi (B)

- **Họ:** 20 đến 40 con cùng lúc. Cá nhỏ đi đàn 3 đến 10 con; cá lớn lững thững, nghiêng mình 0,3 đến 0,5 rad, chu kỳ khoảng 1,7 giây.
- **Mình:** 19 đến 25 con, đàn 2 đến 5 con.
- **Sửa:** số khung mỗi nhịp tăng từ 24-40 lên 24-60 để cá chậm hết giật. Giữ số con để máy yếu chạy được.

## 9. Nền (A)

- **Họ:** nhìn thẳng từ trên xuống đáy biển, nâu hoặc tím trầm, tương phản thấp. Có một phù điêu đá tròn ở giữa, xu rải, rương ở góc, san hô chỉ ở mép.
- **Mình thiếu:** nền nhìn ngang, nhiều chi tiết sáng, cá phía trên nên không ăn với bóng đổ.
- **Sửa:** dựng nền mới nhìn từ trên xuống: cát trầm màu, phù điêu đá ở giữa, đá và san hô ở mép, giữa trống. Mỗi trò một nền.

## 10. Ánh sáng nước (B)

- **Họ:** mạng sáng (caustic) rất nhạt trôi trên đáy; vài bọt khí.
- **Mình:** chùm tia xiên hợp với góc nhìn ngang, sai với góc từ trên.
- **Sửa:** thay tia xiên bằng mạng sáng trôi chậm, hai lớp ngược chiều.

## 11. Súng và đế súng từng cấp (A)

| Cấp | Họ | Mình làm |
| --- | --- | --- |
| Đế | chỏm thép tròn, vòng đen, biển số xanh viền bạc, số vàng | đế vòm thép, vành vàng, biển số riêng, đứng yên khi nòng xoay |
| 1 | nòng đôi mảnh màu xanh | một nòng gọn, xanh lam |
| 2 | khối cầu cam, cánh đen vàng | hai nòng, xanh lục |
| 3 | như trên bằng vàng, dài hơn | ba nòng, có cánh, cam vàng |
| 4 | cỗ máy tím vàng, lõi hồng, to gần gấp đôi | nòng lớn, cánh rộng, lõi tím hồng |

- **Mình thiếu:** đế xoay theo nòng nên nhìn như món đồ chơi quay tròn; bốn cấp chỉ khác màu là chính.
- **Sửa:** tách đế và nòng, dựng lại cả bốn; đổi cấp thì nháy sáng.

## 12. Đạn (B)

- **Họ:** hình dạng khác theo cấp: tinh thể lam, sao chổi lục, mũi tên lửa cam, đều có đuôi sáng.
- **Mình:** một hình, đổi màu và cỡ.
- **Sửa:** bốn hình riêng, đuôi dài dần theo cấp.

## 13. Lưới và trúng đạn (A)

- **Họ:** lưới mạng nhện màu lam, nút lưới sáng, sương xanh toả ra. Cá trúng đạn đỏ lên khoảng 0,2 giây.
- **Mình thiếu:** lưới là nét mảnh, không có sáng.
- **Sửa:** thêm quầng sáng, nút sáng, hai lớp nét. Nhuộm đỏ đã có.

## 14. Cá chết (B)

- **Họ:** cá quay, co lại; cá lớn nổ nhiều lớp: chớp trắng, vòng sóng, tia, mảnh sáng.
- **Mình thiếu:** không có vụ nổ.
- **Sửa:** nổ ba cỡ theo hệ số. Khi người chơi bật giảm chuyển động thì bỏ rung màn và tia.

## 15. Xu (A)

- **Họ:** xu dập nổi, xoay, xếp hàng 5 đến 10 đồng, bay cùng một đường về súng. Cá nhỏ ra xu bạc, cá lớn ra xu vàng.
- **Mình thiếu:** hình tròn phẳng, bay tán loạn.
- **Sửa:** xu dựng 3D xoay 16 khung, xếp chuỗi, bay theo một đường cong.

## 16. Cá trùm (B)

- **Họ:** báo trước bằng băng chữ và nền tối đi; trùm dài khoảng một phần ba màn, có quầng, chuyển động chậm, xuất hiện một mình.
- **Mình:** có chữ báo, có quầng.
- **Sửa:** băng báo có khung và nền tối nhẹ. Mỗi trò một trùm khác nhau.

## 17. Bảng thắng lớn (A)

- **Họ:** vòng tia quay, khung vàng, số nhảy đếm lên, xu trào ra; hiện ngay trên chỗ bắn, không chặn tay.
- **Mình thiếu:** chỉ có chữ bay cùng hiệu ứng chung của sảnh.
- **Sửa:** vòng khiên vàng tự vẽ, tên cá, hệ số, số đếm lên trong khoảng 1 giây. Vẫn bắn tiếp được. *Đã làm.*

## 18. Giao diện (B)

- **Nút:** họ dùng nút vuông viền kim loại cho kỹ năng, nút tròn vàng cho tăng giảm súng nằm sát đế. Mình đặt nút hơi xa đế. Sửa: đưa sát, viền vàng dập nổi. *Đã làm.*
- **Khung:** họ dùng khung vàng chạm, góc có ngọc. Mình viền vàng một nét. Sửa: viền hai lớp, góc có đinh ngọc. *Đã làm.*
- **Chữ số:** họ dùng số vàng chuyển màu, viền nâu đậm, đều bề ngang. Mình dùng một màu. Sửa: chuyển màu vàng, viền tối. *Đã làm.*
- **Lúc đầu không làm, nay đã có cả hai:** nút **Tự bắn** (chọn số viên và mức số dư để dừng, có dòng Chip/giây để người chơi thấy mình đang tiêu bao nhiêu) và nổ hũ (quản trị bật cho từng trò, thưởng là chip).

## 19. Màn chọn phòng (C)

- **Họ:** ba huy hiệu cửa sổ tàu cho ba mức, trùm của từng phòng ló ra khỏi khung, dải ruy băng ghi tên, nền biển sáng.
- **Mình:** không có màn chọn phòng; trong trò có hai sảnh, Thường và Lớn, chỉ khác mức đạn.
- **Đề xuất:** thay phòng bằng **năm trò**, mỗi trò một vùng nước, chọn ngay ở sảnh. Không cần thêm một màn hình trung gian.

## Năm vùng nước

Cả năm dùng chung một engine và cùng bảng hệ số, tỉ lệ bắt, mức chip. Chỉ hình, tên, nền và màu là khác.

| Hệ số | Mẻ Lưới Đầy | Long Cung | Sông Nước Miền Tây | Biển Băng | Vực Sâu |
| --- | --- | --- | --- | --- | --- |
| x2 | Cá cơm | Cá vàng | Ốc bươu | Cá tuyết con | Cá đèn lồng |
| x3 | Cá hề | Cá chép hoa | Ếch đồng | Tôm hồng | Cá dải lụa |
| x5 | Cá bướm | Cá tiên | Tôm càng xanh | Cá cờ băng | Cá mâm lửa |
| x8 | Cá nóc | Hải mã ngọc | Cua đồng | Chim cánh cụt | Sứa đèn |
| x12 | Cá đuối | Cua giáp | Cá lóc | Hải cẩu đốm | Cá cần câu |
| x20 | Rùa biển | Ốc anh vũ | Rái cá | Cua tuyết | Rùa pha lê |
| x30 | Mực ống | Bạch tuộc đỏ | Trâu nước | Kỳ lân biển | Mực lửa |
| x45 | Cá kiếm | Cá rồng vàng | Rắn hổ mây | Cá voi trắng | Cá kiếm vàng |
| x70 | Cá mập | Nghê biển | Ba ba núi | Cá voi sát thủ | Tàu ngầm vàng |
| x150 | Rồng biển | Rùa rồng | Cá sấu chúa | Cá voi lưng gù | Thủy quái |

## Hướng mỹ thuật cho người lớn (thay phần tả mắt to ở trên)

Chủ dự án chê bộ cá đầu tiên giống trò con nít. Hướng mới về dáng và giải phẫu như dưới đây; riêng **màu** thì từ 24/12/2026 chủ dự án muốn sặc sỡ, không còn "tối, tả thực":

- **Màu:** bão hòa cao, mỗi loài một cặp màu tương phản, viền tối (xem mục 5).
- **Dáng:** giải phẫu cá thật, thân thon, khe mang và nắp mang rõ, hàm lộ răng. Không tròn mập.
- **Mắt:** nhỏ, dẹt, nằm sâu dưới xương mày; cá dữ có con ngươi khe dọc. Bỏ đốm sáng to và mí dày.
- **Bề mặt:** vảy và vân chạm nổi thật, khe tối, cạnh sáng. Cá hệ số cao ưu tiên vàng kim, phản chiếu gắt.
- **Ánh sáng:** phòng tối, vài dải đèn sáng gắt, viền sáng mạnh từ phía sau.
- **Trùm:** dáng tượng chạm khắc Á Đông: bờm nhiều lớp, sừng, nanh cong, mắt sâu.
- **Nền:** sâu và tối, chỉ sáng một vùng giữa để cá nổi lên.
- **Hào quang:** theo hạng: x20 và x30 xanh lạnh, x45 và x70 vàng, x150 vàng và đỏ. Không dùng cầu vồng.

Ba mẫu thử (cá trích, cá mập vàng, đầu rồng) nằm trong `assets/generated/nguon/cathuc.py`.

## Tính năng bàn chơi đã có

- **Cẩm nang** (nút "?"): từng con kèm hình, hệ số, tỉ lệ bắt và số chip nhận theo mức đạn đang chọn.
- **Khóa:** đạn đuổi theo con đã chọn, đi xuyên con khác. **Tự bắn:** chọn 100, 300 hoặc 1.000 viên mỗi lần bật, đặt được mức số dư để dừng.
- **Băng và Mồi:** miễn phí, có thời gian hồi. **Bom:** mỗi con trong vòng là một viên thường, tối đa 10 con, số chip hiện trước khi thả.
- Mỗi viên trúng luôn dùng chung một công thức bắt, nên kỹ năng không đổi tỉ lệ trả.
- **Bốn góc súng:** ba súng còn lại ghi rõ "Máy", không đụng ví người chơi, tắt được trong cẩm nang. Cá thuộc về súng bắn trúng viên bắt được.
