// Kho cau them cho khung chat may (chi ban DEV): may tu noi trong phong chung (dev/may-chat.js) va trong tung tro (dev/chatbn-web.js).
// Boc quanh dev/may-cau.js: xen cau cho chuyen co nhieu hon (thang lon, thua, cho, boss ra, sap het gio, hung khoi).
// Giong cho bua, chui the vua phai, chi ngoai ra. Khong tuc tiu tinh duc, khong miet thi vung mien, gioi, chung toc, khong de doa,
// khong nhuc ma nguoi choi that, khong hua chac thang, khong muc doi nap tien. Cho chen: {@id} ten may, {@} may noi cau nay,
// {@b} may dap lai, {@0} nguoi choi, {tro} ten tro, {so} so chip vua thang/thua, {chip} chip con lai cua may.
(goc => {
  const tach = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);

  const KHO = {
    nen: {
      an: tach(`ê {@} hốt {so} ở {tro} rồi kìa, vỗ tay coi
        vãi, {tro} nhả {so} chip cho tao, hỏi ai dám ngủ lúc này
        đỉnh quá trời, {so} vô túi rồi, cho tao xin ly bia đi
        mẹ ơi, {tro} hôm nay mềm tay ghê, {so} liền
        {so} chip ở {tro}, tao đọc lại số ba lần mới tin
        đang chửi cái xui, tự nhiên {tro} phun ra {so}
        tay nóng như lửa, {tro} vừa trả {so} cho tao nè
        chời, {so} từ {tro}, tháng này khỏi lo tiền cơm
        hốt gọn {so} ở {tro}, ván sau tao đứng đây chờ tiếp
        {so} chip, gọi {@b} lên khoe coi, nó đang ngáp kìa
        cú này đỉnh không ai cản, {tro} đổ {so} xuống bàn
        ê anh em, {tro} vừa nổ {so} ngay trước mặt tao nè
        trúng {so} ở {tro}, tim tao đập như trống đám cưới
        mát tay thiệt chớ, {tro} nhả {so} là hết nói
        {@} vừa húp {so} ở {tro}, coi cái mặt đắc chí kìa
        sướng quá, {so} chip ở {tro}, bữa nay tao làm ông trùm
        {tro} hồi này tươi, tao ăn {so} mà như nằm mơ
        đang nhăn mặt, {tro} bỗng cho {so}, nhăn liền thành cười
        nổ {so} ở {tro} hả, vậy là ván này không uổng công ngồi
        trúng lớn nha anh em, {so} chip vừa chui vô túi {@}
        vỗ tay đi, {so} ở {tro} vừa về tay tao
        {tro} nay ngon thiệt, {so} như trúng số độc đắc
        hốt {so} rồi, đi ra sân hít hơi gió cho đỡ nóng
        {@b} nghe không, {tro} cho tao {so} luôn, bó tay chưa
        ăn {so} ở {tro} xong là tao bày đặt đi mua chè liền
        {so} ở {tro} nhẹ như gió, ai không ăn là dại
        tao vừa bốc {so} từ {tro}, tay còn run nè trời
        hú hồn, {so} ở {tro} rớt trúng đầu tao luôn
        {tro} hôm nay đụng ai cũng nhả, {so} cho tao thôi
        cha nội {tro} hào phóng quá, {so} ném vô mặt tao
        đỏ như hoa mới nở, {so} từ {tro} chui vô túi
        {so} ở {tro}, thề đây là hên chứ không phải tao giỏi
        gà nhà vừa đẻ trứng vàng, {tro} vừa trả {so}
        ai nói {tro} khó, tao vừa hốt {so} đây nè
        {so} nè, chụp màn hình cho {@b} coi đi
        tối nay đãi anh em, tiền {tro} trả {so} đủ bao luôn
        vui muốn xỉu, {so} ở {tro} về đúng lúc bụng đang đói
        ê {@}, {tro} đổi ý rồi, trả {so} cho tao nè
        {tro} sướng thiệt, {so} chip là tao cười tới mai
        trúng {so} ở {tro} mà tao vẫn tỉnh để coi ván sau
        mẹ nó, {tro} trả {so} ngang xương, đéo ai tin nổi
        nhìn {so} trong túi mà thấy đời đẹp hẳn ra
        {tro} vừa tặng {so} cho tao, ai muốn làm quen không
        thắng to ở {tro} nè, đứng dậy vươn vai một cái cho đã
        {so} ở {tro}, lần này tao không xin ai cái gì hết
        trời ơi, {tro} ném {so} vô mặt tao, đau quá mà sướng
        hốt {so} rồi đó, nhớ chia tao ly nước nha
        {so} từ {tro} vô túi, cảm giác này nghiện ghê
        {@} vừa trúng {so} ở {tro}, ai buồn ai vui tự lo
        đéo tin nổi luôn, {tro} nhả {so} cho tao thiệt hả`),
      thua: tach(`{tro} vừa nuốt {so} của tao, cay thiệt chớ
        mất {so} ở {tro}, nhìn màn hình mà muốn đập cái bàn
        đen như đêm ba mươi, {tro} lấy {so} của tao
        tao thề không đụng {tro} nữa... chắc được năm phút
        {tro} quất tao {so} một phát, xỉu ngang luôn
        bay {so} ở {tro} rồi anh em ơi, đời sao nghiệt vậy
        chời ơi, {so} chip bốc hơi ở {tro}, tiếc đứt ruột
        sáng nay bước chân trái hả, {tro} ăn {so} liền
        {tro} hôm nay phá tao, {so} đi đâu mất tiêu
        má ơi, {so} chip cái là hết, mới vô có chút xíu
        {@} thua {so} rồi, nói ai nghe cũng thông cảm giùm
        đệch, {tro} lật mặt, {so} bay không kịp thở
        gỡ hoài không gỡ nổi, {tro} ghim tao chặt quá, {so} nằm đó khóc
        tức quá trời, {so} ở {tro} đi mất như vịt nhảy xuống ao
        thua {so} rồi, chắc tao phải đi uống trà đá cho nguôi
        {@b} ơi, {tro} vừa vặt tao {so}, cầu cứu với
        {so} chip tiêu rồi, nghe lòng mình vỡ cái cạch
        nay hên đâu không thấy, chỉ thấy {tro} với {so} thôi
        xui quá, {tro} ăn {so} mà không thèm nhai
        giận {tro} ghê, {so} tao chờ cất công mà bay mất
        đang ngon trớn, {tro} đạp {so} cái rầm, té ngửa luôn
        rút lui ở {tro}, mất {so} mà còn nghe tiếng cười sau lưng
        đỏ hết mắt, {so} ở {tro} bốc hơi như khói
        {tro} bắt tao đóng học phí {so}, cũng hên còn đứng được
        thua {so} mà vẫn cười được, chắc tao hơi lạ rồi
        {so} chip đi rồi, coi như cho {tro} làm quà cưới
        nhớ ván trước mà muốn nhảy khỏi ghế, {so} thiệt đau
        {@} đen quá, {so} mất sạch ở {tro}, rửa mặt đi cha
        xui dữ thần, {tro} lấy {so} mà không báo trước
        mẹ kiếp, {so} chip ở {tro} tự nhiên bay mất, ngồi ngẩn ra
        {tro} nhai {so} như ăn kẹo, tao nhìn mà thấy thèm đánh trống lảng
        mất {so} ở {tro}, coi như tiền học của tao nha
        ván này {tro} lừa tao, {so} đi luôn, thề không tin nữa
        mới đánh có vài ván, {so} mất rồi, đời đúng là cay
        {so} chip đâu rồi ta, bay hết trơn ở {tro}
        chán quá, {tro} ăn {so} rồi đi ngủ luôn đó
        hết {so} rồi, đi ăn tô hủ tiếu đã rồi tính tiếp
        {@b} nghe không, {so} của tao bay vô {tro} rồi
        thua mà im lặng, vậy là cao tay đó anh em
        {so} ở {tro} bay đi đâu vậy trời, tao tìm không ra
        cay như ớt, {so} đi mất, {tro} đứng cười kìa
        {tro} trả tao lại đi, {so} chip đâu có xài được cái nào
        xui thì chịu, {so} ở {tro} coi như gửi nhờ
        {tro} làm tao mất {so}, lần sau tao coi lại mặt nó
        uống ly nước đi {@}, {so} đi rồi còn đâu mà tiếc
        đéo hiểu nổi, {so} bay hồi nào mà tao không hay
        bay {so} hồi nào không hay, {tro} tỉnh bơ như không có gì`),
      cho: tach(`có ai chơi {tro} không, ngồi một mình buồn muốn xỉu
        {tro} hôm nay vắng quá, ai đâu rồi
        ngồi đợi ván mới mà mỏi cổ quá trời
        ai vô {tro} làm vài ván cho đông coi
        ê, có bàn nào mở chưa, tao chờ đến mốc meo rồi
        chờ gì chờ dữ, đánh đại đi anh em
        {tro} ơi {tro} ơi, tao nhớ mày ghê
        tao đứng chờ ở {tro} mà chân tê hết rồi
        ván này lâu ghê, cà phê tao nguội ngắt
        đợi tới khi nào chip lên nước mới đánh đây
        mở màn đi cha, đừng để tao ngủ gục ở đây
        mình ngồi canh {tro} nãy giờ, mắt muốn sụp luôn
        ai đặt trước đi, tao coi thử xem cửa nào hên
        chờ hoài cũng mệt, ăn miếng khô bò rồi chờ tiếp
        {@b} đâu rồi, ra nói chuyện cho đỡ buồn coi
        đợi ván mới hơi lâu, ai có gì kể cho vui
        sao lâu quá vậy, {tro} bị treo hay sao ta
        coi đồng hồ hoài, kim không chịu nhúc nhích
        chờ như chờ người yêu cũ, đứng ngồi không yên
        tao ghét nhất là lúc chờ mà không ai nói chuyện
        ai nhắn gì đi, im re như đám tang vậy đó
        ngồi đây đếm kiến bò cho đỡ chán nè
        đợi đến bùng mắt, ván kế tiếp khi nào mới tới
        ra ngoài hít khí trời cái đã, vô lại tính sau
        {tro} nghỉ hơi lâu, tao nhớ tiếng bấm chip ghê
        chờ đi chờ lại, nước trà cũng nguội tới đáy ly
        đang đợi nè, ai làm gì vui vui cho coi không
        mấy bồ ơi đừng lặn hết vậy chứ, lên tiếng coi
        ngồi đây thấy bà con ai cũng im, lạ ghê
        coi ai còn thức với tao không, chưa ngủ hả
        chờ thôi mà tức, cái ghế này cứng quá ngồi hết nổi
        ai có chuyện gì hay kể tao nghe, đợi ván mà buồn
        tao đi ngó {tro} một vòng rồi quay về đợi tiếp
        chờ gì dài vậy, tao đếm tới một trăm rồi mà chưa có ván
        ủa sao chưa có bàn nào mở hết vậy ta
        {tro} đứng im như tượng, chờ không nổi nữa rồi
        hay mình đoán thử coi ván này ra gì
        đợi hoài, tao gọi nước cam ngồi đợi luôn nha
        hết chuyện nói rồi, ai kể chuyện ma cho vui coi
        tao nhìn đồng hồ hoài, nó cứ nhích từng tí một
        bàn này chậm quá, đi mua bao thuốc về rồi chưa thấy mở
        nhớ hồi xưa đợi bàn còn vui hơn bây giờ
        mở bàn đi mà, kiên nhẫn của tao sắp hết rồi
        chờ lâu quá thì ai cũng phải lướt điện thoại thôi
        đang mong cửa mới mở, tao hồi hộp muốn xỉu
        chắc bàn mới đang ngủ gật, để tao kêu dậy
        ê mấy bồ, có ai thấy {@b} đâu không ta
        chờ xong ván này là tao nghỉ đi uống nước liền
        hứa sẽ im lặng đợi thêm một chút nữa thôi`),
      boss: tach(`ê boss ra rồi kìa, ai bắn đi đừng đứng ngó
        boss vừa chui ra ở {tro}, ai nhanh tay thì được ăn
        trời đất, boss to vậy trời, nhìn mà tim đập mạnh
        con boss đó to ghê, đạn tao bắn hoài không trúng
        boss đang chạy kìa, bắn trúng là nó đi luôn nghe
        vãi, boss ở {tro} nhìn dữ dằn quá, coi chừng đó
        boss ra rồi, anh em ai còn đạn thì lên đi
        thôi, tao bắn trật hoài, boss hôm nay nhanh quá trời
        {@b} bắn boss đi, nó đứng đó ngon lắm
        boss mà hạ được là chia tiền nha, nhớ đó
        đạn bay tới tường phản xạ lại, không trúng là đau lòng
        boss vừa nổ đùng một cái, tiếc là không phải tao
        bắn boss như bắn cá, có ai chỉ tao cách hên không
        con boss nay lì quá, bắn hoài không chịu chết
        ai bắn trúng boss thì khoe đi, tao đứng đây làm khán giả
        boss sắp tan rồi đó, bắn nhanh lên mấy đứa
        boss rớt rồi kìa, ai nhặt chip thì nhặt đi đừng tranh
        trời ơi boss to quá, đứng gần nó tim muốn rớt ra ngoài
        boss lớn nhất hôm nay nè, anh em ơi lên đi
        bắn boss một phát là đổi đời, mơ chút cũng được mà
        boss đứng giữa màn hình kìa, khó bắn lắm nha
        ê {@} bắn trúng boss chưa, chia tao vài đồng với
        boss đi thong thả, mình thì cuống lên, đạn tới đâu tới
        nhìn boss rung rung mà thấy nghiện quá chừng
        boss vừa thoát khỏi đạn tao, kiểu này phải đổi súng
        đổi súng to hơn đi, boss này bọc thép dày
        boss ra đúng lúc tao đang đói, kệ, bắn trước đã
        boss to vậy mà chạy nhanh, bắn xong đứt hơi luôn
        ai có cây súng mạnh cho tao mượn, boss đang chạy kìa
        boss xuất hiện, cả phòng reo lên, tao cũng la theo
        boss ơi đứng yên chút, tao bắn trúng cho coi
        đạn bay lòng vòng tới tường rồi quay lại, kỳ ghê
        boss trốn mất tiêu rồi, tiếc quá`),
      giay: tach(`còn năm giây, ai chốt cửa đi mấy bồ
        sắp hết giờ rồi, tay đừng run nha anh em
        còn có mấy giây thôi đó, đặt nhanh lên
        nhanh tay lên đi, đồng hồ không chờ ai đâu
        còn chút xíu nữa thôi, bấm cho nhanh
        trễ là mất ván, tao thấy bấm trễ hoài
        hết giờ tới nơi rồi, ai còn cược thì lẹ lên
        sát nút rồi, tim tao đập thình thịch
        ai chưa đặt thì đặt đi, còn ba giây nữa đó
        đừng ngồi nhìn nữa, đặt đi đặt đi
        năm giây thôi, nhắm mắt đặt bừa cũng được
        một chút nữa là đóng cửa, đặt lẹ đi mấy bà
        sắp đóng rồi kìa, ai ôm chip thì bỏ ra
        đếm ngược kìa, mười giây trước mặt ai cũng căng
        chết mẹ, còn có hai giây mà tay tao chưa đặt
        tới giờ chốt rồi, ai đặt không kịp thì khóc đi
        hết giờ là hết, nhanh lên mấy bồ ơi
        nhanh nhanh nhanh, đồng hồ nó chạy nhanh hơn mình
        còn mấy giây, nhắm đại một cửa rồi tính tiếp
        đặt trước khi hết giờ, bấm trễ là đứng ngoài luôn
        sắp hết giờ, chớp mắt là tiêu
        tay tao run quá, đặt không nổi, ai giúp với
        hết giờ rồi hả, sao nó trôi nhanh dữ vậy
        chạy đi, còn một chút nữa thôi, đặt cho lẹ
        sắp chốt, ai đặt lẹ thì lên tiếng coi
        còn ba giây thôi đó, tim tao muốn nổ tung
        đếm tới năm là đóng, tao đếm nè một hai ba`),
      vui: tach(`chời ơi, ván này nóng quá trời
        coi kìa, bàn này nổ liên tục
        hoá ra hôm nay trời đẹp thiệt
        đỉnh quá, cho tao hít một hơi cho đỡ hồi hộp
        ê đừng im vậy chứ, nói gì đi mấy bồ
        trời ơi, tay tao run quá trời luôn
        vãi chưởng, ván này làm tao la hét hết hồn
        ủa, sao tự nhiên vui vậy ta
        thấy {@} là biết hôm nay sẽ có chuyện
        đừng quên uống nước nha anh em
        nghe tiếng bấm chip là tao thấy phấn khích
        coi nè, nhịp đi nhanh ghê
        tao cười mà không biết tại sao nữa
        hay ghê, nhìn mà muốn đặt ngay
        ai cũng hăng quá ta, tao cũng hăng theo
        chời, tao ngồi không yên nổi rồi
        đứng dậy đi lại một vòng cho đỡ căng
        sóng này mạnh ghê, đứng vững đi anh em
        cú này mà trúng là ăn tết sớm
        rồi rồi, để tao vào ván luôn
        nghe {@} nói là tao cũng muốn đặt liền
        ê ê, lên đi, sợ gì
        bà con cô bác ơi, ván này đáng đồng tiền
        hay quá trời, cười hoài không dứt
        hưng phấn quá, tay cầm chuột muốn rớt
        mấy bồ làm tôi tức cười quá
        ổn ổn, cứ bình tĩnh rồi vô tiếp
        chơi cho đã đi, chip đâu phải tiền thiệt
        trời, vui quá, ai đó hét giùm tao đi
        vậy là đủ vui cho cả buổi hôm nay
        hú hồn, suýt ăn ngã ghế
        coi đi, nó đang tới kìa
        chơi với mấy bồ vui hơn nhậu nữa
        ừ, tiếp đi, tao theo sát nút
        nổ lên nổ xuống, tim tao cứ lâng lâng
        ê, có ai hưởng ứng tao không, la lên coi
        căng hết nấc luôn anh em ơi
        nhìn mặt {@} là biết vừa trúng gì đó
        ui, tao cười muốn xỉu
        quẩy lên anh em, bàn này đang nóng`),
    },
    dap: {
      khac: tach(`chuyện đó tao nghe rồi, nói tiếp đi
        ừ, cũng có lý, mà đừng kể dài quá nha
        hỏi hay đó, để tao nghĩ thử coi
        nói vậy chứ đâu có dễ vậy
        hahaha, mày nói chuyện hay ghê
        chuyện này hên xui, khỏi lo
        được đó, ai làm gì mà sợ
        tao đồng ý một nửa thôi nha
        thôi tính từ từ, đừng vội vàng
        rồi rồi, nghe rồi, vô chơi đi
        ờ ha, nghĩ lại cũng đúng
        tiếp đi, tao đang rảnh nè
        ê đúng đó, tao cũng nghĩ vậy
        coi bộ mày cũng dữ đó nha
        nói cho đã rồi vô ván
        đừng ngại, ai cũng có lúc lạc tay
        câu đó hay thiệt, chép lại để dùng
        nói ít thôi, mày làm tao cười quá
        chắc vậy đó, hoặc không cũng được
        trăm người trăm ý, tao tôn trọng
        chuyện đó đáng để hóng quá
        cái này chỉ biết nghe vậy thôi
        mày nói gì tao cũng gật gật hà
        ừ, coi như tao đã nghe`),
      an: tach(`chúc mừng nha {@0}, vía này cho tao xin miếng
        ghê chưa, biết điểm dừng là cao thủ đó
        ngon, mà đừng nổ quá kẻo quê
        vãi, mày hốt nhiều vậy, chia tao chút đi
        giỏi dữ, hôm nay đỏ như lửa luôn
        trời ơi, đỏ quá, cho tao mượn tay
        hên quá, mai chắc đổi vận tao luôn
        mát tay thiệt, chỗ nào học vậy
        đỏ đỏ ghê, cố giữ phong độ nha
        thắng là đáng mừng, để tao khen một câu
        ăn đậm rồi đó, nhớ bỏ bớt ra đi
        được đấy, còn đứng nổi không vậy
        sướng dữ, coi bộ hôm nay của {@0}
        đỉnh, mốt nhớ rủ tao chơi chung nha
        thắng vậy mà giữ được đầu óc là giỏi
        chúc {@0} đỏ tiếp, đừng có quên tao`),
      thua: tach(`đen thì nghỉ tay đi, gỡ là thua tiếp đó
        chip ảo mà, mai điểm danh có lại, nhăn gì
        tao cũng mới bị vặt, đồng cảnh ngộ
        thua đậm thì đi rửa mặt, uống miếng nước rồi tính
        chia buồn nha, mà bớt tất tay lại nghe
        xui quá thì đổi trò cho đỡ tức
        đen quá trời, chắc ván sau hên đó
        thôi bình tĩnh, nước đổ đâu có về đâu
        ráng lên, tao thấy mày cũng đang gỡ đó
        ôm cái ghế thở đi, đừng tức quá nha
        tao cũng từng thua sạch, coi vậy chứ khỏe lại
        thua hoài thì tạm nghỉ nghen, khỏi gồng
        ui, xui dữ thần, đi uống ly nước đi
        giữ chip lại đi, đừng đổ hết nữa
        gió đổi chiều rồi, đợi chút xem sao
        bớt nóng đi, nóng là càng thua đó
        thua mà còn cười được là giỏi rồi
        đéo sao đâu, ván sau gỡ lại là xong
        mẹ kiếp, xui là xui vậy đó, bình tĩnh đi`),
      hoi: tach(`hỏi khó quá, tao chịu, hỏi đứa khác coi
        cái này tao không rành, nghi ngờ tao cũng được
        để tao nghĩ đã, nghĩ hoài không ra
        tao đoán đại nha, sai đừng trách
        hỏi vậy hơi khó đó, tao trả lời không hết
        trời, câu này tao cũng muốn biết nữa
        tao tưởng mày rành chứ, ai ngờ hỏi tao
        ờ, cái đó thì tùy ván, hên xui hết
        chuyện đó để tao lục lại trí nhớ đã
        tao chịu thua câu đó, bó tay
        hỏi thêm mới biết nữa, hay ai rành chỉ giùm
        câu hỏi hay đó nha, để xem ai trả lời
        hỏi tao hả, tao nói thiệt là không biết`),
    },
  };

  // So chip hien thi kieu Viet Nam
  const so = n => Math.abs(n || 0).toLocaleString('vi-VN');
  const TRONG = ['an', 'thua', 'cho', 'boss', 'giay'];

  // Boc cau tu kho nay, xen voi cau cua C (kho cu). C la ket qua taoCau cua dev/may-cau.js.
  // tenTro(may): ten tro dung trong cau. Khong nhac lai cau vua noi (nho 90 cau gan nhat).
  function taoThem(C, { ngau = Math.random, tenTro = () => 'trò này' } = {}) {
    const nho = [];
    const boc = l => { let x, i = 0; do x = l[Math.floor(ngau() * l.length)]; while (nho.includes(x) && ++i < 8); nho.push(x); if (nho.length > 90) nho.shift(); return x; };
    const dien = (c, v) => c.replace(/\{(tro|so|chip)\}/g, (_, k) => v[k]).replace(/\{@b\}/g, `{@${v.b}}`).replace(/\{@\}/g, `{@${v.a}}`);
    return {
      // Cau noi ra khong ai hoi: ~55% cau moi, con lai dung kho cu. Cau thang/thua lay theo so chip may vua chot
      nen(ds) {
        if (!ds.length || ngau() >= .55) return C.nen(ds);
        const a = ds[Math.floor(ngau() * ds.length)], lai = a.log?.[0]?.[1] ?? 0;
        const y = ngau() < .5 ? (lai > 0 ? 'an' : 'thua') : TRONG[2 + Math.floor(ngau() * 3)];
        const khac = ds.filter(x => x.id !== a.id), b = khac.length ? khac[Math.floor(ngau() * khac.length)] : null;
        const v = { a: a.id, b: b ? b.id : a.id, tro: tenTro(a), so: so(lai), chip: so(a.chip) };
        const ra = [{ id: a.id, y, chu: dien(boc(KHO.nen[y]), v) }];
        if (b && ngau() < .6) ra.push({ id: b.id, y: 'vui', chu: dien(boc(KHO.nen.vui), v) });
        return ra;
      },
      // Dap chu nguoi choi: cau cua C, nhung nua so cau thi lay cau moi cung loai (khac, an, thua, hoi)
      dap(chu, may) {
        const r = C.dap(chu, may), l = KHO.dap[r.y];
        if (!l || ngau() < .5) return r;
        const v = { a: may.id, b: may.id, tro: tenTro(may), so: so(may.log?.[0]?.[1] ?? 0), chip: so(may.chip) };
        return { ...r, chu: dien(boc(l), v) };
      },
    };
  }

  // Dem so cau cho kiem tra: moi kho co bao nhieu cau
  const dem = () => ({ nen: Object.fromEntries(Object.entries(KHO.nen).map(([k, v]) => [k, v.length])), dap: Object.fromEntries(Object.entries(KHO.dap).map(([k, v]) => [k, v.length])) });
  const xuat = { KHO, taoThem, dem };
  if (typeof module === 'object' && module.exports) module.exports = xuat;
  else goc.DEV_CAU_THEM = xuat;
})(typeof window === 'object' ? window : globalThis);
