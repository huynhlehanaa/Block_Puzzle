// ===== UI functions =====

    function createSettingsPanel() {
        // Kiểm tra đã tồn tại
        if (document.getElementById('game-settings-panel')) {
            return;
        }

        const panel = document.createElement('div');
        panel.id = 'game-settings-panel';

        panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 30px 30px 20px 30px;
        border-radius: 20px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.4);
        z-index: 10000;
        display: none;
        min-width: 500px;
        max-width: 90vw;
        max-height: 85vh;
        overflow-y: auto;
        color: white;
        -webkit-overflow-scrolling: touch;
    `;

        panel.innerHTML = `
    <!-- ✅ Thêm: góc phải trên đóng nút -->
    <button id="top-close-btn" style="
        position: absolute;
        top: 15px;
        right: 15px;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        border: 2px solid rgba(255,255,255,0.4);
        color: white;
        font-size: 20px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
        transition: all 0.3s;
    " onmouseover="this.style.background='rgba(255,255,255,0.3)'"
       onmouseout="this.style.background='rgba(255,255,255,0.2)'">✕</button>

    <div style="text-align: center; margin-bottom: 25px;">
        <h2 style="margin: 0; font-size: 28px; color: white;">⚙️ Cài đặt trò chơi</h2>
    </div>

    <!-- Khu vực dữ liệu người dùng -->
    <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 15px 0; font-size: 18px; color: #FFD700;">👤 Dữ liệu người chơi</h3>

        <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 15px;">
            <!-- Avatar -->
            <div style="position: relative;">
                <div id="avatar-display" style="
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: ${userProfile.avatar.startsWith('#') ? userProfile.avatar : 'transparent'};
                    ${userProfile.avatar.startsWith('data:') ? `background-image: url(${userProfile.avatar}); background-size: cover; background-position: center;` : ''}
                    border: 3px solid white;
                    cursor: pointer;
                "></div>
                <input type="file" id="avatar-upload" accept="image/*" style="display: none;">
            </div>

            <!-- Tên -->
            <div style="flex: 1;">
                <label style="display: block; font-size: 14px; margin-bottom: 5px; color: #FFD700;">Tên người chơi</label>
                <input
                    type="text"
                    id="player-name-input"
                    value="${userProfile.name}"
                    style="
                        width: 100%;
                        padding: 10px;
                        border: 2px solid rgba(255,255,255,0.3);
                        border-radius: 8px;
                        background: rgba(255,255,255,0.2);
                        color: white;
                        font-size: 16px;
                        font-weight: bold;
                    "
                    placeholder="Nhập tên"
                >
            </div>
        </div>

        <button id="save-profile-btn" style="
            width: 100%;
            padding: 10px;
            background: #4CAF50;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            font-weight: bold;
        ">💾 Lưu dữ liệu</button>
    </div>

<!-- Chế độ khởi tạo bàn cờ -->
<div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 15px 0; font-size: 18px; color: #FFD700;">🎮 Chế độ khởi tạo bàn cờ</h3>

    <div style="display: grid; gap: 10px;">
        <label class="board-mode-option" data-mode="empty">
            <input type="radio" name="board-mode" value="empty" ${gameSettings.getBoardMode() === 'endgame' ? '' : (gameSettings.getBoardMode() === 'empty' ? 'checked' : '')}>
            <div>
                <div style="font-size: 16px; font-weight: bold;">⬜ Chế độ hoàn toàn trống</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.7);">Bàn cờ hoàn toàn trống, bắt đầu từ đầu</div>
            </div>
        </label>

        <label class="board-mode-option" data-mode="random">
            <input type="radio" name="board-mode" value="random" ${gameSettings.getBoardMode() === 'random' ? 'checked' : ''}>
            <div>
                <div style="font-size: 16px; font-weight: bold;">🎲 Chế độ ngẫu nhiên</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.7);">Bàn cờ tạo ngẫu nhiên một số khối</div>
            </div>
        </label>

        <label class="board-mode-option" data-mode="endgame">
            <input type="radio" name="board-mode" value="endgame" ${gameSettings.getBoardMode() === 'endgame' ? 'checked' : ''}>
            <div>
                <div style="font-size: 16px; font-weight: bold;">🔥 Chế độ tàn cuộc</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.7);">Bàn cờ khá đông, tính thách thức cao</div>
            </div>
        </label>
    </div>
</div>

<!-- Xem lại bế tắc bật/tắt -->
<div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
    <h3 style="margin: 0 0 15px 0; font-size: 18px; color: #FFD700;">🔍 Xem lại bế tắc</h3>

    <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
        <div>
            <div style="font-size: 16px; font-weight: bold;">Hiển thị xem lại bế tắc</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.7);">Hiển thị phân tích giải pháp tốt nhất khi kết thúc trò chơi</div>
        </div>
        <input type="checkbox" id="deadlock-review-toggle" ${gameSettings.getShowDeadlockReview() ? 'checked' : ''}
               style="width: 24px; height: 24px; cursor: pointer; accent-color: #4CAF50;">
    </label>
</div>

<style>
.board-mode-option {
    display: flex;
    align-items: center;
    padding: 12px;
    background: rgba(255,255,255,0.1);
    border: 2px solid rgba(255,255,255,0.2);
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.3s;
}

.board-mode-option input[type="radio"] {
    margin-right: 10px;
    width: 20px;
    height: 20px;
    cursor: pointer;
}

.board-mode-option input[type="radio"]:checked {
    accent-color: #4CAF50;
}

.board-mode-option:has(input:checked) {
    background: rgba(76,175,80,0.3);
    border-color: #4CAF50;
}
</style>

    <!-- Đóngnút -->
    <button id="close-settings-btn" style="
        width: 100%;
        padding: 12px;
        background: rgba(255,255,255,0.2);
        color: white;
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 8px;
        cursor: pointer;
        font-size: 16px;
        font-weight: bold;
    ">✖️ Đóng</button>
`;
        document.body.appendChild(panel);

        // Gắn sự kiện
        setupSettingsEvents();
    }

    function setupSettingsEvents() {

        // Thêm góc phải trên đóng nút
        document.getElementById('top-close-btn')?.addEventListener('click', () => {
            document.getElementById('game-settings-panel').style.display = 'none';
        });

        // Nút gốc đóng nút
        document.getElementById('close-settings-btn')?.addEventListener('click', () => {
            document.getElementById('game-settings-panel').style.display = 'none';
        });

        const panel = document.getElementById('game-settings-panel');

        // Avatar tải lên
        document.getElementById('avatar-display').addEventListener('click', () => {
            document.getElementById('avatar-upload').click();
        });

        document.getElementById('avatar-upload').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                userProfile.setAvatar(file);
            }
        });

        // Lưu dữ liệu
        document.getElementById('save-profile-btn').addEventListener('click', () => {
            const newName = document.getElementById('player-name-input').value.trim();
            userProfile.setName(newName);
            showNotification('Đã lưu dữ liệu!', 'success');
        });

        // Xem lại bế tắc bật/tắt
        document.getElementById('deadlock-review-toggle')?.addEventListener('change', (e) => {
            gameSettings.setShowDeadlockReview(e.target.checked);
            showNotification(e.target.checked ? 'Đã bật Xem lại bế tắc' : 'ĐãĐóngXem lại bế tắc', 'info');
        });

        // Chọn chế độ bàn cờ
        document.querySelectorAll('input[name="board-mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                gameSettings.setBoardMode(e.target.value);
                updateSettingsPanel();
            });
        });

        // Đóng bảng
        document.getElementById('close-settings-btn').addEventListener('click', () => {
            panel.style.display = 'none';
        });
    }

    function updateSettingsPanel() {
        const avatarDisplay = document.getElementById('avatar-display');
        if (avatarDisplay) {
            if (userProfile.avatar.startsWith('#')) {
                avatarDisplay.style.background = userProfile.avatar;
                avatarDisplay.style.backgroundImage = 'none';
            } else {
                avatarDisplay.style.background = 'transparent';
                avatarDisplay.style.backgroundImage = `url(${userProfile.avatar})`;
                avatarDisplay.style.backgroundSize = 'cover';
                avatarDisplay.style.backgroundPosition = 'center';
            }
        }

        const nameInput = document.getElementById('player-name-input');
        if (nameInput) {
            nameInput.value = userProfile.name;
        }


    }

    function showSettingsPanel() {
        createSettingsPanel();
        const panel = document.getElementById('game-settings-panel');
        panel.style.display = 'block';
        updateSettingsPanel();
    }

    function addSettingsButton() {
        // Kiểm tra đã thêm chưa
        if (document.getElementById('settings-btn')) return;

        const undoButton = document.querySelector('button');
        if (!undoButton) {
            setTimeout(addSettingsButton, 500);
            return;
        }

        const buttonContainer = undoButton.parentElement;

        const settingsBtn = document.createElement('button');
        settingsBtn.id = 'settings-btn';
        settingsBtn.textContent = 'Cài đặt';
        settingsBtn.style.cssText = `
        padding: 12px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
        margin-left: 10px;
    `;

        settingsBtn.addEventListener('click', showSettingsPanel);
        buttonContainer.appendChild(settingsBtn);
    }

    function initGameSettings() {
        setTimeout(() => {
            addSettingsButton();
            console.log('\u2705 Tr\u00f2 ch\u01a1i c\u00e0i \u0111\u1eb7 tH\u1ec7 th\u1ed1ng \u0111\u00e3 kh\u1edfi t\u1ea1o');
            console.log('\ud83d\udc64 Ng\u01b0\u1eddi ch\u01a1i hi\u1ec7n t\u1ea1i:', userProfile.name);
        }, 1000);
    }

    function showSimpleGameOver() {
        // ✅ Trực tiếp từ DOM đọc nội dung văn bản và chuyển đổi thành số
        const finalScore = parseInt(document.getElementById('score').innerText) || 0;

        const message = `
        🎮 Trò chơi kết thúc!

        Điểm cuối cùng: ${finalScore}

        Có muốn chơi lại không?
    `;

        showConfirmDialog(
            message.replace(/\n/g, '<br>'),
            () => {
                restartGame();
            },
            () => {
                console.log('Người chơi chọn không chơi lại');
            }
        );
    }

    function setupPieceDragging(container, shapeObj) {
        let clone = null;
        let savedOffsetX = 0;
        let savedOffsetY = 0;

        container.addEventListener('pointerdown', (e) => {
            // Ngăn chặn hành động mặc định và sự kiện nổi lên
            e.preventDefault();
            e.stopPropagation();

            // Chỉ trên thiết bị cảm ứng cấm cuộn
            const isTouchDevice = e.pointerType === 'touch' || 'ontouchstart' in window;
            if (isTouchDevice) {
                document.body.style.overflow = 'hidden';
                document.body.style.touchAction = 'none';
            }

            if (isDragging) return;

            isDragging = true;
            draggedPiece = container;
            currentShape = shapeObj;

            const startPos = {
                x: e.touches ? e.touches[0].clientX : e.clientX,
                y: e.touches ? e.touches[0].clientY : e.clientY
            };

            const containerRect = container.getBoundingClientRect();

            // Tính Độ lệch của ngón tay trong container gốc
            savedOffsetX = startPos.x - containerRect.left;
            savedOffsetY = startPos.y - containerRect.top;


            // ✅ Lấy kích thước trực tiếp từ ô cell thực tế của dòng được chọn trước
            const originalCell = container.querySelector('.p-cell.filled');
            const actualCellSize = originalCell ? originalCell.getBoundingClientRect().width : 30;

            // Tạo lại clone mới (không sử dụng lớp piece-container để tránh CSS scale gây khó khăn)
            clone = document.createElement('div');
            clone.style.position = 'fixed';
            clone.style.pointerEvents = 'none';
            clone.style.zIndex = '1000';
            clone.style.opacity = '0.9';
            clone.style.margin = '0';
            clone.style.padding = '0';
            clone.style.transform = 'none';
            // ✅ Sử dụng kích thước thực tế của mảng khối
            clone.style.width = (shapeObj.s[0].length * actualCellSize) + 'px';
            clone.style.height = (shapeObj.s.length * actualCellSize) + 'px';

            // Tạo lại vẽ lưới
            shapeObj.s.forEach((row, r) => {
                row.forEach((cell, c) => {
                    if (cell) {
                        const cellDiv = document.createElement('div');
                        cellDiv.className = 'p-cell filled';
                        cellDiv.style.backgroundColor = shapeObj.color;
                        cellDiv.style.position = 'absolute';
                        // ✅ Thêm cssText để buộc cảnh CSS
                        cellDiv.style.cssText = `
                position: absolute !important;
                width: ${actualCellSize}px !important;
                height: ${actualCellSize}px !important;
                left: ${c * actualCellSize}px !important;
                top: ${r * actualCellSize}px !important;
                background-color: ${shapeObj.color} !important;
                border-radius: 3px !important;
                box-shadow: inset 2px 2px 0 rgba(255,255,255,0.4), inset -2px -2px 0 rgba(0,0,0,0.2) !important;
            `;
                        clone.appendChild(cellDiv);
                    }
                });
            });

            document.body.appendChild(clone);

            // Cache lại đo đạc cho cả phiên kéo
            _dragBoardRect = boardElement.getBoundingClientRect();
            _dragCellPitch = getBoardCellPitch();
            _ghostLastPos = { clientX: startPos.x, clientY: startPos.y };

            // Định vị hàm
            const positionClone = (fingerX, fingerY) => {
                clone.style.left = (fingerX - savedOffsetX) + 'px';
                clone.style.top = (fingerY - savedOffsetY) + 'px';
            };

            // Khởi tạo vị trí
            positionClone(startPos.x, startPos.y);

            container.style.opacity = '0.3';

            // ✅ Dùng tỉ lệ để tính dragOffset
            dragOffset.c = (savedOffsetX / containerRect.width) * shapeObj.s[0].length;
            dragOffset.r = (savedOffsetY / containerRect.height) * shapeObj.s.length;

            const moveHandler = (e) => {
                if (!clone) return;

                const currentPos = {
                    x: e.touches ? e.touches[0].clientX : e.clientX,
                    y: e.touches ? e.touches[0].clientY : e.clientY
                };

                positionClone(currentPos.x, currentPos.y);
                _ghostLastPos = { clientX: currentPos.x, clientY: currentPos.y };
                if (!_ghostRAF) {
                    _ghostRAF = requestAnimationFrame(() => {
                        _ghostRAF = 0;
                        if (_ghostLastPos) updateGhostPreview(_ghostLastPos);
                    });
                }
            };

            const upHandler = (e) => {
                window.removeEventListener('pointermove', moveHandler);
                window.removeEventListener('pointerup', upHandler);
                window.removeEventListener('touchmove', moveHandler);
                window.removeEventListener('touchend', upHandler);

                // ✅ Khôi phục cuộn
                const isTouchDevice = e.pointerType === 'touch' || 'ontouchstart' in window;
                if (isTouchDevice) {
                    document.body.style.overflow = '';
                    document.body.style.touchAction = '';
                }

                if (clone) {
                    clone.remove();
                    clone = null;
                }

                if (_ghostRAF) {
                    cancelAnimationFrame(_ghostRAF);
                    _ghostRAF = 0;
                }
                _ghostLastPos = null;
                _dragBoardRect = null;
                _dragCellPitch = null;

                const finalPos = e.changedTouches ?
                    { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY } :
                    { x: e.clientX, y: e.clientY };

                const placed = tryPlacePiece({ clientX: finalPos.x, clientY: finalPos.y });

                if (placed) {
                    draggedPiece.remove();
                    setTimeout(() => {
                        if (piecesArea.children.length === 0) {
                            renderNewPieces();
                        } else {
                            // ✅ Chỉ kiểm tra, không xử lý. Logic xử lý gửi cho hàm isGameOver()
                            isGameOver();
                        }
                    }, 100);
                } else {
                    draggedPiece.style.opacity = '1';
                }

                clearGhost();
                draggedPiece = null;
                isDragging = false;
            };

            window.addEventListener('pointermove', moveHandler, { passive: false });
            window.addEventListener('pointerup', upHandler);
            window.addEventListener('touchmove', moveHandler, { passive: false });
            window.addEventListener('touchend', upHandler);
        });
    }


    function updateGhostPreview(e) {
        const boardRect = _dragBoardRect || boardElement.getBoundingClientRect();
        const cellSize = _dragCellPitch || getBoardCellPitch();

        const mouseX = e.clientX - boardRect.left;
        const mouseY = e.clientY - boardRect.top;

        const baseC = Math.floor(mouseX / cellSize - dragOffset.c + 0.5);
        const baseR = Math.floor(mouseY / cellSize - dragOffset.r + 0.5);

        clearGhost();

        // ✅ Thử các vị trí xung quanh để tìm điểm đặt gần nhất có thể
        const tryPositions = [
            [baseR, baseC],
            [baseR - 1, baseC],
            [baseR + 1, baseC],
            [baseR, baseC - 1],
            [baseR, baseC + 1]
        ];

        for (const [r, c] of tryPositions) {
            if (r >= -1 && r <= boardSize && c >= -1 && c <= boardSize) {
                if (canPlace(currentShape.s, r, c)) {
                    showGhost(currentShape.s, r, c);
                    return; // Tìm thấy thì dừng
                }
            }
        }
    }

    function tryPlacePiece(e) {
        const boardRect = _dragBoardRect || boardElement.getBoundingClientRect();
        const cellSize = _dragCellPitch || getBoardCellPitch();

        const mouseX = e.clientX - boardRect.left;
        const mouseY = e.clientY - boardRect.top;

        // Tính vị trí ban đầu
        const baseC = Math.floor(mouseX / cellSize - dragOffset.c + 0.5);
        const baseR = Math.floor(mouseY / cellSize - dragOffset.r + 0.5);

        // ✅ Thử đặt quanh 9 vị trí (giữa + trên dưới trái phải + 4 góc)
        const tryPositions = [
            [baseR, baseC],           // giữa
            [baseR - 1, baseC],       // Trên
            [baseR + 1, baseC],       // Dưới
            [baseR, baseC - 1],       // Trái
            [baseR, baseC + 1],       // Phải
            [baseR - 1, baseC - 1],   // Trái trên
            [baseR - 1, baseC + 1],   // Phải trên
            [baseR + 1, baseC - 1],   // Trái dưới
            [baseR + 1, baseC + 1]    // Phải dưới
        ];

        // Thử đặt theo thứ tự ưu tiên
        for (const [r, c] of tryPositions) {
            if (canPlace(currentShape.s, r, c)) {
                const currentPieces = getCurrentPieces();
                place(currentShape, r, c, currentPieces);

                // Ghi nhận vị trí đặt
                if (!window.currentRoundPlacements) {
                    window.currentRoundPlacements = [];
                }
                window.currentRoundPlacements.push({
                    shape: JSON.parse(JSON.stringify(currentShape.s)),
                    r: r,
                    c: c
                });

                const beforeClear = getBoardFullLines();
                checkAndClear();
                const afterClear = getBoardFullLines();

                if (beforeClear === afterClear) {
                    streakCount = 0;
                }

                return true;
            }
        }

        return false;
    }

    function showGameOverPanel() {
        const currentScore = parseInt(document.getElementById('score').innerText);

        // ✅ Lấy tất cả vị trí đặt ở vòng này
        const userPlacements = window.currentRoundPlacements || [];

        console.log('==================== Bắt đầu phân tích tàn cuộc ====================');
        console.log('📊 Số lượng ghi nhẬn vị trí đặt của người chơi:', userPlacements.length);
        console.log('📊 Chi tiết vị trí đặt của người chơi:', userPlacements);
        console.log('📊 Trạng thái bàn cờ khởi tạo:', window.initialBoardState);
        console.log('📊 Khối vòng này:', window.currentRoundPieces);

        // ✅✅ Sử dụng hàm mới để phân tích giải pháp đúng của trạng thái ban đầu
        const correctSolution = performInitialStateAIAnalysis(
            window.initialBoardState,
            window.currentRoundPieces
        );

        console.log('📊 Kết quả giải pháp AI:', correctSolution);
        console.log('==================================================');

        // Tạo lớp che
        const overlay = document.createElement('div');
        overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 10000;
    `;

        // Tạo bảng
        const panel = document.createElement('div');
        panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 90%;
        max-width: 1200px;
        max-height: 85vh;
        background: white;
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        z-index: 10001;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    `;

        // Khu vực tiêu đề
        const header = document.createElement('div');
        header.style.cssText = `
        padding: 24px;
        background: linear-gradient(135deg, #ef5350 0%, #e53935 100%);
        color: white;
        text-align: center;
    `;
        header.innerHTML = `
        <h2 style="margin: 0 0 8px 0; font-size: 28px;">🎮 Trò chơi kết thúc</h2>
        <p style="margin: 0; font-size: 20px; font-weight: bold;">Điểm lần này：${currentScore}</p>
    `;

        // Khu vực nội dung
        const content = document.createElement('div');
        content.style.cssText = `
        padding: 24px;
        overflow-y: auto;
        flex: 1;
    `;

        if (!correctSolution || correctSolution.length === 0) {
            // Trường hợp không có lời giải
            content.innerHTML = `
        <div style="text-align: center; padding: 40px; font-size: 18px; color: #666;">
            <p style="margin-bottom: 16px; font-size: 22px;">😔 Lượt này là vị trí chết chắc</p>
            <p style="color: #999;">Tổ hợp khối này và trạng thái bàn cờ không thể tiếp tục trò chơi dù đặt như thế nào</p>
        </div>
    `;
        } else {
            // Trường hợp có lời giải - Hiển thị giải pháp đúng và vị trí sai
            const errorExplanation = analyzeUserError(userPlacements, correctSolution);

            const explanationDiv = document.createElement('div');
            explanationDiv.style.cssText = `
            background: #fff3e0;
            border-left: 4px solid #ff9800;
            padding: 16px;
            margin-bottom: 20px;
            border-radius: 8px;
        `;
            explanationDiv.innerHTML = `
            <h3 style="margin: 0 0 12px 0; color: #e65100; font-size: 18px;">❌ Phân tích lỗi</h3>
            <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #333;">${errorExplanation}</p>
        `;

            content.appendChild(explanationDiv);

            // Hiển thị cách giải đúng
            const solutionTitle = document.createElement('h3');
            solutionTitle.style.cssText = `
            margin: 0 0 16px 0;
            font-size: 20px;
            color: #333;
            text-align: center;
        `;
            solutionTitle.textContent = '✅ Cách đặt đúng';

            const stepsContainer = document.createElement('div');
            stepsContainer.style.cssText = `
            display: flex;
            gap: 20px;
            justify-content: center;
            flex-wrap: wrap;
        `;

            correctSolution.forEach((step, index) => {
                const stepDiv = createGameOverStepVisualization(step, index, correctSolution, userPlacements);
                stepsContainer.appendChild(stepDiv);
            });

            content.appendChild(solutionTitle);
            content.appendChild(stepsContainer);
        }

        // Khu vực nút
        const footer = document.createElement('div');
        footer.style.cssText = `
        padding: 20px 24px;
        background: #f5f5f5;
        display: flex;
        justify-content: center;
        gap: 16px;
    `;

        // ✅ Nút thử lại lượt này
        const retryBtn = document.createElement('button');
        retryBtn.textContent = '🔄 Thử lại lượt này';
        retryBtn.style.cssText = `
    padding: 12px 32px;
    background: linear-gradient(135deg, #42a5f5 0%, #1e88e5 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(66, 165, 245, 0.4);
`;
        retryBtn.onclick = () => {
            panel.remove();
            overlay.remove();
            retryCurrentRound();
        };

        // Nút bắt đầu mới hoàn toàn
        const restartBtn = document.createElement('button');
        restartBtn.textContent = '🆕 Bắt đầu mới';
        restartBtn.style.cssText = `
    padding: 12px 32px;
    background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(102, 187, 106, 0.4);
`;
        restartBtn.onclick = () => {
            panel.remove();
            overlay.remove();
            location.reload();
        };

        footer.appendChild(retryBtn);      // Thử lại lượt này
        footer.appendChild(restartBtn);    // Bắt đầu mới hoàn toàn

        panel.appendChild(header);
        panel.appendChild(content);
        panel.appendChild(footer);

        document.body.appendChild(overlay);
        document.body.appendChild(panel);
    }

    // ===== 4. Sửa hàm phân tích lỗi, phân tích tất cả vị trí đặt =====
    function analyzeUserError(userPlacements, correctSolution) {
        if (!userPlacements || userPlacements.length === 0) {
            return 'Do khối được đặt vị trí không đúng, Dẫn đến các khối còn lại không thể tìm được vị trí phù hợp, gãy ra tình huống chết.';
        }

        // Tìm vị trí đặt lỗi đầu tiên
        for (let i = 0; i < userPlacements.length && i < correctSolution.length; i++) {
            const userPlace = userPlacements[i];
            const correctPlace = correctSolution[i];

            // Kiểm tra hình dạng có giống nhau không
            const sameShape = JSON.stringify(userPlace.shape) === JSON.stringify(correctPlace.shape);

            if (sameShape) {
                // Hình dạng giống, kiểm tra vị trí có giống nhau không
                if (userPlace.r !== correctPlace.r || userPlace.c !== correctPlace.c) {
                    const wrongShapeName = matchShapeName(userPlace.shape);
                    const wrongPos = `Hàng ${userPlace.r + 1}, Cột ${userPlace.c + 1}`;
                    const correctPos = `Hàng ${correctPlace.r + 1}, Cột ${correctPlace.c + 1}`;

                    return `Do bạn tại bước ${i + 1} đặt <strong>${wrongShapeName}</strong> khối tại <strong>${wrongPos}</strong>, chứ không phải vị trí đúng <strong>${correctPos}</strong>, Dẫn đến không thể kịp thời tạo không gian cho các khối tiếp theo đặt vào, gãy ra tình huống chết.`;
                }
            } else {
                // Hình dạng khác nhau, chứ rõ thứ tự sai rồi
                const userShapeName = matchShapeName(userPlace.shape);
                const correctShapeName = matchShapeName(correctPlace.shape);

                return `Do bạn tại bước ${i + 1} đặt <strong>${userShapeName}</strong> khối, nhưng cách đặt đúng là trước tiên đặt <strong>${correctShapeName}</strong> khối, Dẫn đến khối tiếp theo không thể đặt đúng, gãy ra tình huống chết.`;
            }
        }

        // Nếu tất cả đều khớp, Có thể là vấn đề của khối cuối cùng
        const lastUserPlace = userPlacements[userPlacements.length - 1];
        const wrongShapeName = matchShapeName(lastUserPlace.shape);
        const wrongPos = `Hàng ${lastUserPlace.r + 1}, Cột ${lastUserPlace.c + 1}`;

        return `Do bạn đặt <strong>${wrongShapeName}</strong> khối tại <strong>${wrongPos}</strong> vị trí không đúng, chiếm dụng không gian then chốt, dẫn tới các khối còn lại không thể đặt, gãy ra tình huống chết.`;
    }

    function createGameOverBoardVisualization(currentStep, stepIndex, allSteps, userPlacements) {
        const boardDiv = document.createElement('div');
        boardDiv.style.cssText = `
        display: grid;
        grid-template-columns: repeat(8, 35px);
        grid-template-rows: repeat(8, 35px);
        gap: 2px;
        background: #ddd;
        padding: 4px;
        border-radius: 8px;
    `;

        const board = Array(8).fill(0).map(() => Array(8).fill(0));
        const boardColors = Array(8).fill(0).map(() => Array(8).fill(null));
        const errorCells = new Set(); // Ghi lại các ô không gian mà người dùng đặt sai

        // ✅ 1. Trước tiên tải bảng cờ ban đầu (đằng nằng xám nằng)
        if (window.initialBoardState) {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (window.initialBoardState[r][c]) {
                        board[r][c] = 0.5; // 0.5 đại diện cho khối khởi tạo
                        boardColors[r][c] = '#ffd54f'; // Màu vàng
                    }
                }
            }
        }

        // ✅ 2. Đánh dấu "cho đến bước hiện tại" tất cả các vị trí lỗi (hiển thị tích lũy)
        if (userPlacements && userPlacements.length > 0) {
            // Chỉ lặp đến "số bước người dùng thực tế đặt"
            const maxStep = Math.min(stepIndex, userPlacements.length - 1);

            for (let i = 0; i <= maxStep; i++) {
                const userPlace = userPlacements[i];

                // ← Thêm kiểm tra này!
                if (!userPlace) continue;

                const correctPlace = i < allSteps.length ? allSteps[i] : null;

                // Kiểm tra có đặt sai vị trí
                let isWrong = false;
                if (correctPlace) {
                    const sameShape = JSON.stringify(userPlace.shape) === JSON.stringify(correctPlace.shape);
                    if (!sameShape || userPlace.r !== correctPlace.r || userPlace.c !== correctPlace.c) {
                        isWrong = true;
                    }
                } else {
                    isWrong = true;
                }

                // Nếu đặt sai, đánh dấu các ô này
                if (isWrong) {
                    for (let r = 0; r < userPlace.shape.length; r++) {
                        for (let c = 0; c < userPlace.shape[0].length; c++) {
                            if (userPlace.shape[r][c]) {
                                const br = userPlace.r + r;
                                const bc = userPlace.c + c;
                                if (br >= 0 && br < 8 && bc >= 0 && bc < 8) {
                                    errorCells.add(`${br},${bc}`);
                                }
                            }
                        }
                    }
                }
            }
        }

        // ✅ 3. Định nghĩa màu cố định cho mỗi bước (Xanh lá, Tím, Xanh dương)
        const stepColors = ['#66bb6a', '#ab47bc', '#42a5f5']; // Xanh lá, Tím, Xanh dương

        // ✅ 4. Tải các khối bước của giải pháp đúng
        for (let i = 0; i <= stepIndex; i++) {
            const step = allSteps[i];
            const stepColor = stepColors[i % 3];

            // Đặt khối
            for (let r = 0; r < step.shape.length; r++) {
                for (let c = 0; c < step.shape[0].length; c++) {
                    if (step.shape[r][c]) {
                        const br = step.r + r;
                        const bc = step.c + c;
                        board[br][bc] = 1; // 1 đại diện cho khối giải pháp đúng
                        boardColors[br][bc] = stepColor;
                    }
                }
            }

            // Nếu không phải bước hiện tại, cần mô phỏng xóa
            if (i < stepIndex) {
                // Xóa hàng đầy
                for (let r = 0; r < 8; r++) {
                    if (board[r].every(cell => cell !== 0)) {
                        board[r].fill(0);
                        boardColors[r].fill(null);
                    }
                }

                // Xóa cột đầy
                for (let c = 0; c < 8; c++) {
                    let isFull = true;
                    for (let r = 0; r < 8; r++) {
                        if (board[r][c] === 0) {
                            isFull = false;
                            break;
                        }
                    }
                    if (isFull) {
                        for (let r = 0; r < 8; r++) {
                            board[r][c] = 0;
                            boardColors[r][c] = null;
                        }
                    }
                }
            }
        }

        // ✅ 5. Kiểm tra hàng và cột có thể xóa ở bước hiện tại (Chỉ đánh dấu những gì giải pháp đúng có thể xóa)
        const clearableLines = new Set();
        for (let r = 0; r < 8; r++) {
            if (board[r].every(cell => cell !== 0)) {
                clearableLines.add(`row-${r}`);
            }
        }
        for (let c = 0; c < 8; c++) {
            let isFull = true;
            for (let r = 0; r < 8; r++) {
                if (board[r][c] === 0) {
                    isFull = false;
                    break;
                }
            }
            if (isFull) {
                clearableLines.add(`col-${c}`);
            }
        }

        // ✅ 6. Vẽ bảng cờ
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const cell = document.createElement('div');
                cell.style.cssText = `
                width: 35px;
                height: 35px;
                border-radius: 4px;
                position: relative;
            `;

                const isRowClearable = clearableLines.has(`row-${r}`);
                const isColClearable = clearableLines.has(`col-${c}`);
                const isError = errorCells.has(`${r},${c}`);

                if (board[r][c] === 1) {
                    // Khối giải pháp đúng (Xanh lá/Tím/Xanh dương)
                    cell.style.background = boardColors[r][c];

                    // Nếu là hàng cột có thể xóa, thêm viền đen
                    if (isRowClearable || isColClearable) {
                        cell.style.boxShadow = 'inset 0 0 0 3px #000000';
                    }
                } else if (board[r][c] === 0.5) {
                    // Khối bảng cờ khởi tạo (Màu vàng)
                    cell.style.background = '#ffd54f';
                    cell.style.opacity = '0.8';

                    // Nếu là hàng cột có thể xóa, thêm viền đen
                    if (isRowClearable || isColClearable) {
                        cell.style.boxShadow = 'inset 0 0 0 3px #000000';
                    }
                } else {
                    // Ô trống
                    cell.style.background = '#e8eaf6';
                }

                // ✅ Nếu là vị trí lỗi, thêm viền đỏ (đè lên viền đen)
                if (isError) {
                    cell.style.boxShadow = 'inset 0 0 0 3px #ef5350';
                    // Nếu ô trống được đánh dấu là lỗi, đổi màu nền
                    if (board[r][c] === 0) {
                        cell.style.background = '#ffebee';
                    }
                }

                boardDiv.appendChild(cell);
            }
        }

        return boardDiv;
    }

    // ===== 6. Tạo hiển thị bước (bao gồm bảng cờ) =====
    function createGameOverStepVisualization(step, stepIndex, allSteps, userPlacements) {
        const stepDiv = document.createElement('div');
        stepDiv.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: #f5f5f5;
        border-radius: 12px;
        min-width: 300px;
    `;

        // Tiêu đề bước
        const stepTitle = document.createElement('div');
        stepTitle.style.cssText = `
        font-size: 16px;
        font-weight: bold;
        color: #333;
        margin-bottom: 8px;
    `;
        const shapeName = matchShapeName(step.shape);
        stepTitle.textContent = `Bước ${stepIndex + 1}: ${shapeName}`;

        // Thông tin vị trí
        const positionInfo = document.createElement('div');
        positionInfo.style.cssText = `
        font-size: 14px;
        color: #666;
        margin-bottom: 8px;
    `;
        positionInfo.textContent = `Vị trí: Hàng ${step.r + 1}, Cột ${step.c + 1}`;

        // Kiểm tra có phải bước lỗi
        let isWrongStep = false;
        if (userPlacements && userPlacements[stepIndex]) {
            const userPlace = userPlacements[stepIndex];
            const sameShape = JSON.stringify(userPlace.shape) === JSON.stringify(step.shape);
            if (!sameShape || userPlace.r !== step.r || userPlace.c !== step.c) {
                isWrongStep = true;
            }
        }

        // Nếu là bước lỗi, thêm nhãn cảnh báo
        if (isWrongStep) {
            const errorLabel = document.createElement('div');
            errorLabel.style.cssText = `
            background: #ef5350;
            color: white;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 4px;
        `;
            errorLabel.textContent = '❌ Bạn đã sai ở bước này';
            stepDiv.appendChild(errorLabel);
        }

        stepDiv.appendChild(stepTitle);
        stepDiv.appendChild(positionInfo);

        // ✅ Gọi hàm hiển thị bảng cờ
        const boardVis = createGameOverBoardVisualization(step, stepIndex, allSteps, userPlacements);
        stepDiv.appendChild(boardVis);

        // Xem trước khối
        const piecePreview = document.createElement('div');
        piecePreview.style.cssText = `
        display: grid;
        grid-template-columns: repeat(${step.shape[0].length}, 20px);
        grid-template-rows: repeat(${step.shape.length}, 20px);
        gap: 2px;
        margin-top: 8px;
    `;

        step.shape.forEach(row => {
            row.forEach(cell => {
                const cellDiv = document.createElement('div');
                cellDiv.style.cssText = `
                width: 20px;
                height: 20px;
                border-radius: 3px;
                background: ${cell ? '#66bb6a' : 'transparent'};
            `;
                piecePreview.appendChild(cellDiv);
            });
        });

        stepDiv.appendChild(piecePreview);

        return stepDiv;
    }

    function showGhost(shape, r, c) {
        shape.forEach((row, i) => row.forEach((val, j) => {
            if(val) boardElement.children[(r+i)*boardSize+(c+j)]?.classList.add('ghost');
        }));
    }

    function clearGhost() {
        // boardSize=8 nên 64 node là ít; vẫn giữ đơn giản nhưng tránh tạo Array mới
        const cells = boardElement.children;
        for (let i = 0; i < cells.length; i++) cells[i].classList.remove('ghost');
    }

    function showNoSolutionPanel() {
        const oldPanel = document.getElementById('no-solution-panel');
        if (oldPanel) oldPanel.remove();

        const panel = document.createElement('div');
        panel.id = 'no-solution-panel';
        panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #ff6b6b 0%, #c92a2a 100%);
        border-radius: 15px;
        padding: 30px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        z-index: 10000;
        color: white;
        text-align: center;
        font-family: Arial, sans-serif;
    `;

        const closeBtn = document.createElement('button');
        closeBtn.textContent = 'Xác nhận';
        closeBtn.style.cssText = `
        padding: 12px 24px;
        background: white;
        color: #c92a2a;
        border: none;
        border-radius: 8px;
        font-weight: bold;
        font-size: 14px;
        cursor: pointer;
        transition: 0.2s;
        margin-top: 20px;
    `;
        closeBtn.onclick = () => panel.remove();

        panel.innerHTML = `
        <h2 style="margin: 0 0 20px 0; font-size: 24px;">❌ Không có giải pháp</h2>
        <p style="margin: 0 0 20px 0; font-size: 16px;">Khối hiện tại không thể tìm được phương án đặt hợp lệ</p>
    `;
        panel.appendChild(closeBtn);

        document.body.appendChild(panel);
    }

    function showAnalysisPanel(steps, stepNumbers) {
        // Xóa bảng cũ và bộ đếm thời gian
        const oldPanel = document.getElementById('ai-analysis-panel');
        if (oldPanel) {
            oldPanel.remove();
            if (window.aiPanelTimer) clearTimeout(window.aiPanelTimer);
            if (window.aiCountdownTimer) clearInterval(window.aiCountdownTimer);
        }

        // Tạo bảng
        const panel = document.createElement('div');
        panel.id = 'ai-analysis-panel';
        const AI_PANEL_AUTO_CLOSE_SECONDS = 10;

        let html = '';

        // Kiểm tra có lời giải hay không
        if (steps === null || steps.length === 0) {
            // Trường hợp vô giải
            html = `
            <h2 style="color: #ff4757; margin: 0 0 10px 0; font-size: 16px;">😵 Thế cờ này vô giải</h2>
            <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.15); border-radius: 8px;">
                <div style="font-size: 32px; margin-bottom: 10px;">🚫</div>
                <div style="font-size: 13px; line-height: 1.6;">
                    Dù sắp xếp theo cách nào<br>
                    các khối còn lại cũng không thể đặt hết lên bàn cờ<br><br>
                    <span style="opacity: 0.8; font-size: 11px;">Gợi ý: bắt đầu lại hoặc thử khối khác</span>
                </div>
            </div>
        `;
        } else {
            // Trường hợp có lời giải
            html = '<h2 style="margin: 0 0 10px 0; font-size: 16px;">🤖 Lời giải của AI</h2>';

            steps.forEach((step, idx) => {
                const colors = ['#00FF00', '#FF0000', '#0000FF'];
                const colorNames = ['Xanh lá', 'Đỏ', 'Xanh dương'];

                // Tạo xem trước khối
                const rows = step.shape.length;
                const cols = step.shape[0].length;
                let previewHTML = `<div class="step-preview" style="grid-template-columns: repeat(${cols}, 15px);">`;

                step.shape.forEach(row => {
                    row.forEach(cell => {
                        const bgColor = cell ? colors[idx] : 'transparent';
                        previewHTML += `<div class="step-preview-cell" style="background: ${bgColor};"></div>`;
                    });
                });
                previewHTML += '</div>';

                html += `
                <div class="analysis-step">
                    <div class="step-number" style="color: ${colors[idx]};">${stepNumbers[idx]}</div>
                    ${previewHTML}
                    <div class="step-info">
                        <div style="font-weight: bold; margin-bottom: 2px; font-size: 12px;">
                            Bước ${idx + 1} - Viền ${colorNames[idx]}
                        </div>
                        <div style="opacity: 0.9; font-size: 11px;">
                            Vị trí: Hàng ${step.r + 1}, cột ${step.c + 1}
                        </div>
                    </div>
                </div>
            `;
            });
        }

        html += `<button id="close-analysis-btn">❌ Đóng <span id="countdown">(${AI_PANEL_AUTO_CLOSE_SECONDS})</span></button>`;

        panel.innerHTML = html;
        document.body.appendChild(panel);

        // ========================================
        // 🔥 Có thể kéo toàn bộ bảng
        // ========================================
        let isDragging = false;
        let currentX, currentY, initialX, initialY;

        panel.addEventListener('mousedown', dragStart);
        panel.addEventListener('touchstart', dragStart);

        function dragStart(e) {
            // Nếu bấm vào nút đóng thì không kéo
            if (e.target.id === 'close-analysis-btn' || e.target.closest('#close-analysis-btn')) {
                return;
            }

            if (e.type === 'touchstart') {
                initialX = e.touches[0].clientX - panel.offsetLeft;
                initialY = e.touches[0].clientY - panel.offsetTop;
            } else {
                initialX = e.clientX - panel.offsetLeft;
                initialY = e.clientY - panel.offsetTop;
            }

            isDragging = true;
            panel.style.cursor = 'grabbing';

            document.addEventListener('mousemove', drag);
            document.addEventListener('touchmove', drag);
            document.addEventListener('mouseup', dragEnd);
            document.addEventListener('touchend', dragEnd);
        }

        function drag(e) {
            if (!isDragging) return;

            e.preventDefault();

            if (e.type === 'touchmove') {
                currentX = e.touches[0].clientX - initialX;
                currentY = e.touches[0].clientY - initialY;
            } else {
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
            }

            // Giới hạn trong phạm vi cửa sổ
            const maxX = window.innerWidth - panel.offsetWidth;
            const maxY = window.innerHeight - panel.offsetHeight;

            currentX = Math.max(0, Math.min(currentX, maxX));
            currentY = Math.max(0, Math.min(currentY, maxY));

            panel.style.left = currentX + 'px';
            panel.style.top = currentY + 'px';
            panel.style.right = 'auto';
            panel.style.bottom = 'auto';
        }

        function dragEnd() {
            isDragging = false;
            panel.style.cursor = 'grab';

            document.removeEventListener('mousemove', drag);
            document.removeEventListener('touchmove', drag);
            document.removeEventListener('mouseup', dragEnd);
            document.removeEventListener('touchend', dragEnd);
        }

        // Hàm xóa gợi ý
        const clearAnalysis = () => {
            panel.remove();
            if (window.aiPanelTimer) clearTimeout(window.aiPanelTimer);
            if (window.aiCountdownTimer) clearInterval(window.aiCountdownTimer);
            // Xóa mọi gợi ý
            document.querySelectorAll('.cell').forEach(c => {
                c.classList.remove('hint-step-1', 'hint-step-2', 'hint-step-3');
                c.style.boxShadow = '';
                const arrow = c.querySelector('.ai-arrow');
                if (arrow) arrow.remove();
            });
        };

        // Gắn sự kiện nút đóng
        document.getElementById('close-analysis-btn').onclick = clearAnalysis;

        // Hiển thị đếm ngược
        let countdown = AI_PANEL_AUTO_CLOSE_SECONDS;
        const countdownEl = document.getElementById('countdown');
        window.aiCountdownTimer = setInterval(() => {
            countdown--;
            if (countdownEl) countdownEl.innerText = `(${countdown})`;
        }, 1000);

        // Tự đóng theo cấu hình
        window.aiPanelTimer = setTimeout(clearAnalysis, AI_PANEL_AUTO_CLOSE_SECONDS * 1000);
    }

    // matchShapeName dùng allShapes toàn cục (nguồn dữ liệu duy nhất)
    function matchShapeName(shape) {
        const shapeStr = JSON.stringify(shape);
        for (let lib of allShapes) {
            if (JSON.stringify(lib.s) === shapeStr) return lib.name;
        }
        return `Khối ${shape.flat().filter(c => c === 1).length} ô`;
    }

    // ========== Hệ thống thông báo thống nhất ==========

    /**
    * Hiển thị thông báo tùy chỉnh
    * @param {string} message - Nội dung cần hiển thị
    * @param {string} type - Loại: 'success', 'error', 'warning', 'info'
    * @param {number} duration - Thời gian tự đóng (ms), 0 nghĩa là cần đóng thủ công
    * @param {function} onClose - Hàm callback sau khi đóng
     */
    function showNotification(message, type = 'info', duration = 3000, onClose = null) {
        // Xóa thông báo cũ (nếu có)
        const existingNotif = document.getElementById('custom-notification');
        if (existingNotif) {
            existingNotif.remove();
        }

        // Tạo phần tử thông báo
        const notification = document.createElement('div');
        notification.id = 'custom-notification';
        notification.className = `notification notification-${type}`;

        // Chọn biểu tượng theo loại
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icons[type] || 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

        // Thêm vào trang
        document.body.appendChild(notification);

        // Thêm hiệu ứng xuất hiện
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Tự đóng
        if (duration > 0) {
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    notification.remove();
                    if (onClose) onClose();
                }, 300);
            }, duration);
        }
    }

    /**
    * Hiển thị hộp thoại xác nhận
    * @param {string} message - Nội dung cần hiển thị
    * @param {function} onConfirm - Callback sau khi xác nhận
    * @param {function} onCancel - Callback sau khi hủy
     */
    function showConfirmDialog(message, onConfirm, onCancel = null) {
        // Xóa hộp thoại cũ
        const existingDialog = document.getElementById('custom-dialog');
        if (existingDialog) {
            existingDialog.remove();
        }

        const dialog = document.createElement('div');
        dialog.id = 'custom-dialog';
        dialog.className = 'dialog-overlay';

        dialog.innerHTML = `
        <div class="dialog-box">
            <div class="dialog-content">
                <div class="dialog-icon">❓</div>
                <div class="dialog-message">${message}</div>
            </div>
            <div class="dialog-buttons">
                <button class="dialog-btn dialog-btn-cancel" onclick="this.closest('.dialog-overlay').remove(); ${onCancel ? 'arguments[0]()' : ''}">Hủy</button>
                <button class="dialog-btn dialog-btn-confirm" onclick="this.closest('.dialog-overlay').remove(); arguments[0]();">Xác nhận</button>
            </div>
        </div>
    `;

        document.body.appendChild(dialog);

        // Gắn sự kiện nút
        const confirmBtn = dialog.querySelector('.dialog-btn-confirm');
        const cancelBtn = dialog.querySelector('.dialog-btn-cancel');

        confirmBtn.onclick = () => {
            dialog.remove();
            if (onConfirm) onConfirm();
        };

        cancelBtn.onclick = () => {
            dialog.remove();
            if (onCancel) onCancel();
        };

        // Bấm nền để đóng
        dialog.onclick = (e) => {
            if (e.target === dialog) {
                dialog.remove();
                if (onCancel) onCancel();
            }
        };

        setTimeout(() => {
            dialog.classList.add('show');
        }, 10);
    }

    function showGameManual() {
        // Tạo lớp phủ
        const overlay = document.createElement('div');
        overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
        z-index: 9999;
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: auto;
        padding: 20px;
    `;

        // Tạo cửa sổ hướng dẫn
        const manualBox = document.createElement('div');
        manualBox.style.cssText = `
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 15px;
        max-width: 900px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    `;

        // Tạo nút đóng
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '✕';
        closeBtn.style.cssText = `
        position: sticky;
        top: 10px;
        right: 10px;
        float: right;
        background-color: rgba(255, 255, 255, 0.2);
        color: white;
        border: 2px solid white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        font-size: 24px;
        cursor: pointer;
        z-index: 10;
        transition: all 0.3s;
        margin: 10px;
    `;
        closeBtn.addEventListener('mouseover', () => {
            closeBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
            closeBtn.style.transform = 'rotate(90deg)';
        });
        closeBtn.addEventListener('mouseout', () => {
            closeBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
            closeBtn.style.transform = 'rotate(0deg)';
        });

        // Tạo vùng chứa nội dung
        const content = document.createElement('div');
        content.style.cssText = `
        padding: 40px;
        color: white;
        clear: both;
    `;

        content.innerHTML = `
        <h1 style="text-align: center; font-size: 36px; margin-bottom: 30px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
            🧩 Hướng dẫn trò chơi 
            Block Puzzle
        </h1>

        <div style="background: rgba(255, 255, 255, 0.1); padding: 25px; border-radius: 10px; margin-bottom: 30px; border-left: 5px solid #ffd54f;">
            <h2 style="font-size: 24px; margin-bottom: 15px;">👨‍💻 Lời nhắn từ nhóm chúng mình</h2>
            <p style="line-height: 1.8; font-size: 16px; text-align: justify; margin-top: 15px;">
                Gần đây, các trò chơi kiểu Block Blast đã rất phổ biến. Tuy nhiên chúng mình nhận thấy nhiều trò chơi trên thị trường có vấn đề đáng lo: <strong>cố tình tạo tổ hợp khối vô giải</strong> để ép người chơi xem quảng cáo hồi sinh; hoặc <strong>thiếu công cụ hỗ trợ học tập hiệu quả</strong>, khiến người chơi dễ lặp lại sai lầm khi bị kẹt.
            </p>
            <p style="line-height: 1.8; font-size: 16px; text-align: justify; margin-top: 15px;">
                Chính những quan sát đó đã thúc đẩy nhóm chúng mình xây dựng <strong>nền tảng luyện tập thông minh</strong> này. Mục tiêu rất rõ ràng: <strong>tạo một môi trường chơi thuần túy, công bằng và có giá trị học tập</strong>. Tại đây, mỗi bộ khối đều <span style="color: #ffd54f;">được đảm bảo có lời giải</span>, mỗi thế kẹt đều có thể tìm ra lựa chọn tốt hơn bằng phân tích thông minh, và mỗi ván chơi đều là một bài tập tư duy logic.
            </p>
            <p style="line-height: 1.8; font-size: 16px; text-align: justify; margin-top: 15px;">
                Chúng mình tin rằng <strong>niềm vui chơi game thực sự không nên xây trên sự thất vọng và quảng cáo bắt buộc</strong>. Qua nền tảng này, chúng mình hy vọng người chơi không chỉ rèn phối hợp tay-mắt và chiến lược bố trí, mà còn phát triển tư duy bậc cao về dự đoán và đánh giá khả năng — kỹ năng rất giá trị cả trong game lẫn cuộc sống.
            </p>
            <p style="line-height: 1.8; font-size: 16px; text-align: justify; margin-top: 15px; font-style: italic; color: #ffd54f;">
                “Mỗi khối là một cơ hội suy nghĩ; mỗi lần xóa là một chiến thắng của logic.”
            </p>
        </div>

        <div style="background: rgba(255, 255, 255, 0.1); padding: 25px; border-radius: 10px; margin-bottom: 30px;">
            <h2 style="font-size: 24px; margin-bottom: 15px;">🎮 Lối chơi cốt lõi</h2>
            <h3 style="font-size: 20px; margin-top: 20px; color: #ffd54f;">Đặt khối và xóa</h3>
            <ul style="line-height: 1.8; font-size: 16px;">
                <li>Đặt khối trên bàn cờ 8x8</li>
                <li>Kích hoạt xóa khi lấp đầy hàng ngang hoặc dọc</li>
            </ul>

            <h3 style="font-size: 20px; margin-top: 20px; color: #ffd54f;">Hệ thống điểm thưởng nâng cao</h3>
            <ul style="line-height: 1.8; font-size: 16px;">
                <li><strong>Combo (xóa liên hoàn)</strong>: Xóa nhiều hàng/cột trong cùng lượt nhận thêm tối đa 100 điểm</li>
                <li><strong>Streak (chuỗi)</strong>: Mỗi lượt liên tiếp có xóa sẽ cộng dồn hệ số điểm thêm 5% (không giới hạn)</li>
            </ul>

            <h3 style="font-size: 20px; margin-top: 20px; color: #ffd54f;">Mục tiêu cuối cùng</h3>
            <p style="line-height: 1.8; font-size: 16px;">
                 Theo đuổi điểm số cao bằng bố trí chiến lược trước khi bàn cờ hết chỗ
            </p>
        </div>

        <div style="background: rgba(255, 255, 255, 0.1); padding: 25px; border-radius: 10px; margin-bottom: 30px;">
            <h2 style="font-size: 24px; margin-bottom: 15px;">🧠 Chuyên đề thuật toán thông minh</h2>
            <p style="line-height: 1.8; font-size: 16px; margin-bottom: 20px;">
                Khi hệ thống vận hành, bốn thuật toán cốt lõi sẽ chạy song song ở nền để đảm bảo thế cờ hợp lý và có thể giải:
            </p>

            <div style="margin-left: 20px;">
                <h3 style="font-size: 18px; margin-top: 15px; color: #81c784;">1. 🛡️ Thuật toán sinh khối thông minh (Smart Spawner) — “Bảo đảm có lời giải”</h3>
                <ul style="line-height: 1.8; font-size: 15px;">
                    <li>Trước khi tạo 3 khối vòng kế tiếp, hệ thống sẽ quét mật độ bàn cờ</li>
                    <li>Thuật toán duyệt toàn bộ để bảo đảm tổ hợp tạo ra có ít nhất một thứ tự đặt hết được</li>
                    <li>Khi không gian hẹp, hệ thống tự tăng trọng số xuất hiện của khối nhỏ</li>
                </ul>

                <h3 style="font-size: 18px; margin-top: 15px; color: #81c784;">2. 🔍 Tìm kiếm đường đi heuristic (Heuristic Search)</h3>
                <ul style="line-height: 1.8; font-size: 15px;">
                    <li>Chấm điểm đa chiều theo “ô trống còn lại”, “mức độ hốc kín” và “độ phẳng bàn cờ”</li>
                    <li>AI duyệt các hoán vị để tìm đường có kỳ vọng điểm số cao nhất</li>
                </ul>

                <h3 style="font-size: 18px; margin-top: 15px; color: #81c784;">3. 🕸️ Tạo câu đố phụ thuộc đường đi (Path Dependency)</h3>
                <ul style="line-height: 1.8; font-size: 15px;">
                    <li>Hệ thống chủ động tạo ra các tổ hợp có thứ tự lời giải gần như duy nhất</li>
                    <li>Luyện tập tư duy thuật toán dài hạn của người chơi</li>
                </ul>

            </div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.1); padding: 25px; border-radius: 10px; margin-bottom: 30px;">
            <h2 style="font-size: 24px; margin-bottom: 15px;">🚀 Công cụ phân tích và hỗ trợ chuyên sâu</h2>

            <h3 style="font-size: 18px; margin-top: 15px; color: #ffd54f;">⏪ Hoàn tác và xem lại thế kẹt</h3>
            <ul style="line-height: 1.8; font-size: 16px;">
                <li><strong>Hoàn tác</strong>: Cho phép quay lại bước trước để sửa quyết định sai</li>
                <li><strong>Xem lại bế tắc</strong>: Khi GameOver, hệ thống sẽ khởi động phân tích phục bàn</li>
            </ul>

            <h3 style="font-size: 18px; margin-top: 15px; color: #ffd54f;">🤖 Hỗ trợ AI thông minh</h3>
            <ul style="line-height: 1.8; font-size: 16px;">
                <li><strong>Phân tích AI</strong>: Hiển thị ngay điểm đặt tối ưu cho thế cờ hiện tại</li>
            </ul>

        </div>

        <div style="background: rgba(255, 255, 255, 0.1); padding: 25px; border-radius: 10px; margin-bottom: 30px;">
            <h2 style="font-size: 24px; margin-bottom: 15px;">🏆 Chế độ luyện tập</h2>
            <ul style="line-height: 1.8; font-size: 16px;">
                <li><strong>⬜ Chế độ trống hoàn toàn</strong>: Khai cuộc truyền thống, luyện chiến lược bố cục cơ bản</li>
                <li><strong>🎲 Chế độ ngẫu nhiên</strong>: Khởi tạo 20% ô nhiễu, luyện khả năng ứng biến</li>
                <li><strong>🔥 Chế độ tàn cuộc</strong>: Khởi tạo đến 65%, thử thách khai thác không gian dưới áp lực cao</li>
                <li><strong>⏱️ Thử thách tính giờ</strong>: Tối đa hóa điểm trong 10 phút</li>
                <li><strong>♾️ Luyện tập vô hạn</strong>: Tập trung kỹ năng sinh tồn dài hạn</li>
            </ul>
        </div>

        <div style="background: rgba(255, 255, 255, 0.15); padding: 30px; border-radius: 10px; margin-top: 40px;">
            <h2 style="font-size: 24px; margin-bottom: 25px; text-align: center;">📦 Bảng đối chiếu toàn bộ hình dạng khối</h2>
            <div id="shapesGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; margin-top: 20px;">
            </div>
        </div>

        <div style="text-align: center; margin-top: 40px; padding: 30px; background: rgba(255, 215, 79, 0.2); border-radius: 10px;">
            <h2 style="font-size: 28px; margin-bottom: 15px;">🎯 Bạn đã sẵn sàng thách thức giới hạn logic của mình chưa？</h2>
            <p style="font-size: 18px; line-height: 1.6;">
                Bây giờ hãy bắt đầu hành trình luyện tập thông minh của bạn！<br>
                Mỗi lần chơi đều là một cơ hội trưởng thành.
            </p>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px;">
</div>
    `;

        // Tạo hình khối - phiên bản đầy đủ
        const shapesGrid = content.querySelector('#shapesGrid');

        allShapes.forEach(shape => {
            const shapeItem = document.createElement('div');
            shapeItem.style.cssText = `
            background: rgba(0, 0, 0, 0.3);
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        `;

            const canvas = document.createElement('canvas');
            const cellSize = 15;
            const rows = shape.s.length;
            const cols = shape.s[0].length || 1;
            canvas.width = cols * cellSize;
            canvas.height = rows * cellSize;
            canvas.style.cssText = `
    margin: 0 auto;
    display: block;
    margin-bottom: 10px;
    image-rendering: pixelated;
`;

        //  Tính căn giữa trước khi vẽ lên canvas
            const maxSize = 5; // Kích thước khối lớn nhất
            const offsetX = Math.floor((maxSize - cols) * cellSize / 2);
            const offsetY = Math.floor((maxSize - rows) * cellSize / 2);
            canvas.width = maxSize * cellSize;
            canvas.height = maxSize * cellSize;

            const ctx = canvas.getContext('2d');
            for (let r = 0; r < rows; r++) {
                const rowData = Array.isArray(shape.s[r]) ? shape.s[r] : [shape.s[r]];
                for (let c = 0; c < rowData.length; c++) {
                    if (rowData[c] === 1) {
                        ctx.fillStyle = shape.color;
                        ctx.fillRect(c * cellSize + offsetX, r * cellSize + offsetY, cellSize - 1, cellSize - 1);
                    }
                }
            }

            const nameDiv = document.createElement('div');
            nameDiv.style.cssText = `
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 5px;
        `;
            nameDiv.textContent = shape.name;

            const codeDiv = document.createElement('div');
            codeDiv.style.cssText = `
            font-size: 12px;
            color: #ffd54f;
            font-family: monospace;
        `;
            codeDiv.textContent = shape.code;

            shapeItem.appendChild(canvas);
            shapeItem.appendChild(nameDiv);
            shapeItem.appendChild(codeDiv);
            shapesGrid.appendChild(shapeItem);
        });

        manualBox.appendChild(closeBtn);
        manualBox.appendChild(content);
        overlay.appendChild(manualBox);
        document.body.appendChild(overlay);

        // Chức năng đóng
        const closeManual = () => {
            document.body.removeChild(overlay);
        };

        closeBtn.addEventListener('click', closeManual);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeManual();
            }
        });
    }

window.gameSettings = {
    userProfile,
    showSettings: showSettingsPanel,
    init: initGameSettings
};
