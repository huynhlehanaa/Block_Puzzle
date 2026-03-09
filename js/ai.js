// ===== AI classes, settings and generation functions =====

    class GameSettings {
        constructor() {
            this.boardMode = localStorage.getItem('woodoku_board_mode') || 'endgame';
            // Xem lại bế tắc cài đặt，mặc định true (bật)
            this.showDeadlockReview = localStorage.getItem('woodoku_show_deadlock_review') !== 'false';
        }

        setBoardMode(mode) {
            this.boardMode = mode;
            localStorage.setItem('woodoku_board_mode', mode);
        }

        getBoardMode() {
            return this.boardMode;
        }

        // Xem lại bế tắc bật/tắt
        setShowDeadlockReview(value) {
            this.showDeadlockReview = value;
            localStorage.setItem('woodoku_show_deadlock_review', value);
        }

        // Xem lại bế tắc cài đặt
        getShowDeadlockReview() {
            return this.showDeadlockReview;
        }
    }

    const gameSettings = new GameSettings();

    // ========== Quản lý dữ liệu người dùng ==========
    class UserProfile {
        constructor() {
            this.loadProfile();
        }

        loadProfile() {
            const saved = localStorage.getItem('woodoku_user_profile');
            if (saved) {
                const profile = JSON.parse(saved);
                this.name = profile.name;
                this.avatar = profile.avatar;
            } else {
                this.generateRandom();
            }
        }

        generateRandom() {
            // Tên tiếng Anh ngẫu nhiên
            this.name = this.randomString(8);
            // Màu avatar ngẫu nhiên
            this.avatar = this.randomColor();
            this.save();
        }

        randomString(length) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
            let result = '';
            for (let i = 0; i < length; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        }

        randomColor() {
            const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
            return colors[Math.floor(Math.random() * colors.length)];
        }

        save() {
            localStorage.setItem('woodoku_user_profile', JSON.stringify({
                name: this.name,
                avatar: this.avatar
            }));
        }

        setName(newName) {
            this.name = newName || this.randomString(8);
            this.save();
        }

        setAvatar(file) {
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.avatar = e.target.result;
                    this.save();
                    updateSettingsPanel();
                };
                reader.readAsDataURL(file);
            }
        }

        resetAvatar() {
            this.avatar = this.randomColor();
            this.save();
        }
    }

    // khởi tạo người dùng dữ liệu
    const userProfile = new UserProfile();

    function getStrategiesByDensity(density) {
        if (density < 0.4) {
            // Mật độ thấp: Chiến lược đơn giản
            return [
                { name: 'Ngẫu nhiên thông minh', method: generateSmartRandom, weight: 1.0 }
            ];
        } else if (density < 0.6) {
            // Mật độ trung thấp: Chiến lược cơ bản hỗn hợp
            return [
                { name: 'Cấu trúc ngược', method: constructChallengingPuzzle, weight: 0.5 },
                { name: 'Tìm kiếm thuận', method: searchChallengingPuzzle, weight: 0.3 },
                { name: 'Chế độ kết hợp', method: hybridGeneration, weight: 0.2 }
            ];
        } else if (density < 0.8) {
            // Mật độ trung cao: Chiến lược nâng cao
            return [
                { name: 'Cấu trúc ngược', method: constructChallengingPuzzle, weight: 0.35 },
                { name: 'Tìm kiếm thuận', method: searchChallengingPuzzle, weight: 0.25 },
                { name: 'Phụ thuộc đường đi', method: generatePathDependencyPuzzle, weight: 0.3 },
                { name: 'Chế độ kết hợp', method: hybridGeneration, weight: 0.1 }
            ];
        } else {
            // Mật độ cao: Chiến lược khó nhất
            return [
                { name: 'Tìm kiếm thuận', method: searchChallengingPuzzle, weight: 0.4 },
                { name: 'Cấu trúc ngược', method: constructChallengingPuzzle, weight: 0.3 },
                { name: 'Kết hợp + Lừa', method: hybridGenerationWithDecoy, weight: 0.2 },
                { name: 'Phụ thuộc đường đi', method: generatePathDependencyPuzzle, weight: 0.1 }
            ];
        }
    }

    // Chọn ngẫu nhiên có trọng số
    function weightedRandom(items) {
        const total = items.reduce((sum, item) => sum + item.weight, 0);
        let random = Math.random() * total;

        for (let item of items) {
            random -= item.weight;
            if (random <= 0) return item;
        }
        return items[0];
    }

    function generateSmartRandom() {
        const maxAttempts = 200; // Tăng lên 200 lần
        const density = getBoardDensity();

        // Điều chỉnh sở thích kích thước khối dựa trên mật độ
        let sizePreference;
        if(density < 0.3) {
            sizePreference = [1, 5]; // Mật độ thấp: bất kỳ kích thước
        } else if(density < 0.6) {
            sizePreference = [1, 3]; // Mật độ trung: thiên nhỏ
        } else {
            sizePreference = [1, 2]; // Mật độ cao: Chỉ dùng nhỏ nhất
        }

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const pieces = [
                getShapeBySize(sizePreference[0], sizePreference[1]),
                getShapeBySize(sizePreference[0], sizePreference[1]),
                getShapeBySize(sizePreference[0], sizePreference[1])
            ];

            const solution = findCompleteSolution(pieces, boardState);
            if (solution) {
                aiSolution = solution;
                aiSolution.difficulty = 'smart-random';
                return pieces;
            }
        }

        return null; // Thất bại sẽ vào đảm bảo cuối cùng
    }

    // Thêm: Chọn khối theo phạm vi kích thước
    function getShapeBySize(minSize, maxSize) {
        const filtered = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= minSize && area <= maxSize;
        });

        return cloneShape(filtered[Math.floor(Math.random() * filtered.length)]);
    }

    function generatePathDependencyPuzzle() {
        const maxAttempts = 100;
        const smallShapes = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= 2 && area <= 4; // Khối loại trung nhỏ
        });

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            // Bước 1: Chọn ngẫu nhiên khối nhỏ đầu tiên
            const pieceA = cloneShape(smallShapes[Math.floor(Math.random() * smallShapes.length)]);

            // Thử tất cả vị trí đặt của A
            for (let r1 = 0; r1 < 8; r1++) {
                for (let c1 = 0; c1 < 8; c1++) {
                    if (!canPlaceOnBoard(pieceA.s, r1, c1, boardState)) continue;

                    const board1 = simulatePlace(pieceA.s, r1, c1, boardState);
                    const cleared1 = simulateLineClear(board1);

                    // A phải xóa ít nhất 1 dòng
                    const cleared1Count = getClearedLineCount(board1, cleared1);
                    if (cleared1Count === 0) continue;

                    // Bước 2: Chọn ngẫu nhiên khối nhỏ thứ hai
                    const pieceB = cloneShape(smallShapes[Math.floor(Math.random() * smallShapes.length)]);

                    // Thử tất cả vị trí đặt của B
                    for (let r2 = 0; r2 < 8; r2++) {
                        for (let c2 = 0; c2 < 8; c2++) {
                            if (!canPlaceOnBoard(pieceB.s, r2, c2, cleared1)) continue;

                            const board2 = simulatePlace(pieceB.s, r2, c2, cleared1);
                            const cleared2 = simulateLineClear(board2);

                            // B cũng phải xóa ít nhất 1 dòng
                            const cleared2Count = getClearedLineCount(board2, cleared2);
                            if (cleared2Count === 0) continue;

                            // Bước 3: Tìm một khối lớn C
                            const bigShapes = allShapes.filter(s => {
                                const area = s.s.flat().filter(v => v).length;
                                return area >= 5;
                            });

                            for (let bigShape of bigShapes) {
                                const pieceC = cloneShape(bigShape);

                                // Xác minh quan trọng: C không thể đặt trên bàn cờ gốc
                                if (hasValidPlacement(pieceC.s, boardState)) continue;

                                // Nhưng có thể đặt trên board2
                                const allCPositions = findAllValidPositions(pieceC.s, cleared2);
                                if (allCPositions.length === 0) continue;

                                // Chọn vị trí không chồng với A, B
                                let cPos = null;
                                for (let pos of allCPositions) {
                                    const overlapsA = checkOverlap(pieceC.s, pos.r, pos.c, pieceA.s, r1, c1);
                                    const overlapsB = checkOverlap(pieceC.s, pos.r, pos.c, pieceB.s, r2, c2);

                                    if (!overlapsA && !overlapsB) {
                                        cPos = pos;
                                        break;
                                    }
                                }

                                if (!cPos) continue;

                                // Xác minh phụ thuộc đường đi: Các thứ tự khác đều không giải được
                                const isPathDependent = validatePathDependency(
                                    [pieceA, pieceB, pieceC],
                                    [
                                        { r: r1, c: c1 },
                                        { r: r2, c: c2 },
                                        { r: cPos.r, c: cPos.c }
                                    ],
                                    boardState
                                );

                                if (!isPathDependent) continue;

                                // ✅ Tìm thấy câu đố phụ thuộc đường đi hợp lệ
                                aiSolution = {
                                    pieces: [
                                        { piece: cloneShape(pieceA), name: pieceA.name },
                                        { piece: cloneShape(pieceB), name: pieceB.name },
                                        { piece: cloneShape(pieceC), name: pieceC.name }
                                    ],
                                    steps: [
                                        {
                                            piece: cloneShape(pieceA),
                                            pieceName: pieceA.name,
                                            position: { row: r1, col: c1 },
                                            notation: toNotation(r1, c1),
                                            clearedLines: cleared1Count
                                        },
                                        {
                                            piece: cloneShape(pieceB),
                                            pieceName: pieceB.name,
                                            position: { row: r2, col: c2 },
                                            notation: toNotation(r2, c2),
                                            clearedLines: cleared2Count
                                        },
                                        {
                                            piece: cloneShape(pieceC),
                                            pieceName: pieceC.name,
                                            position: { row: cPos.r, col: cPos.c },
                                            notation: toNotation(cPos.r, cPos.c),
                                            clearedLines: 0
                                        }
                                    ],
                                    foundAt: new Date().toISOString(),
                                    difficulty: 'path-dependent',
                                    pathInfo: {
                                        validOrder: 'A→B→C',
                                        invalidOrders: ['B→A→C', 'C→A→B', 'A→C→B', 'B→C→A', 'C→B→A']
                                    }
                                };

                                return [pieceA, pieceB, pieceC];
                            }
                        }
                    }
                }
            }
        }

        return null;
    }

    function validatePathDependency(pieces, correctPositions, board) {
        const [pieceA, pieceB, pieceC] = pieces;
        const [posA, posB, posC] = correctPositions;

        // Định nghĩa tất cả thứ tự có thể (trừ thứ tự đúng A→B→C)
        const alternativeOrders = [
            { order: [1, 0, 2], name: 'B→A→C' }, // B→A→C
            { order: [2, 0, 1], name: 'C→A→B' }, // C→A→B
            { order: [0, 2, 1], name: 'A→C→B' }, // A→C→B
            { order: [1, 2, 0], name: 'B→C→A' }, // B→C→A
            { order: [2, 1, 0], name: 'C→B→A' }  // C→B→A
        ];

        // Kiểm tra tất cả thứ tự thay thế có đều không giải được
        for (let { order, name } of alternativeOrders) {
            let testBoard = cloneBoard(board);
            let success = true;

            for (let i of order) {
                const piece = pieces[i];
                const placed = tryPlaceAnywhere(piece.s, testBoard);

                if (!placed) {
                    success = false;
                    break;
                }

                testBoard = placed.board;
            }

            // Nếu bất kỳ thứ tự thay thế nào thành công thì không phải phụ thuộc đường đi thực sự
            if (success) {
                //console.log(`⚠️ Thứ tự ${name}  cũng có thể giải, không phải phụ thuộc đường đi thực sự`);
                return false;
            }
        }

        // Tất cả thứ tự thay thế đều thất bại, xác nhận là phụ thuộc đường đi
        return true;
    }

    function hybridGenerationWithDecoy() {
        const maxAttempts = 50;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            // Trước tiên dùng cấu trúc ngược để tìm tổ hợp cơ bản có lời giải
            const base = constructChallengingPuzzle();
            if (!base) continue;

            const [pieceA, pieceB, bigPiece] = base;

            // Đảm bảo tổ hợp cơ bản có giải pháp hoàn chỉnh
            const baseSolution = findCompleteSolution([pieceA, pieceB, bigPiece], boardState);
            if (!baseSolution) continue;

            // Phân tích khối lớn cần xóa hàng/cột nào
            const targetLines = analyzeRequiredClears(bigPiece, boardState);

            // 🔑 Tìm kiếm kẻ lừa (có vẻ có thể giúp xóa hàng/cột mục tiêu)
            const decoy = findDecoyPiece(
                bigPiece,
                targetLines,
                boardState,
                [pieceA, pieceB],
                baseSolution
            );

            if (!decoy) continue;

            // 🎭 Tổ hợp mới：pieceA + pieceB + bigPiece + decoy
            // Nhưng chỉ cho người chơi 3：pieceA+ decoy + bigPiece

            // Phương án 1: Thay pieceB bằng decoy
            const decoyCombo1 = [pieceA, decoy, bigPiece];
            const solution1 = findCompleteSolution(decoyCombo1, boardState);

            // Phương án 2: Thay pieceA bằng decoy
            const decoyCombo2 = [decoy, pieceB, bigPiece];
            const solution2 = findCompleteSolution(decoyCombo2, boardState);

            // 🔑 Quan trọng: Ít nhất một tổ hợp có lời giải, nhưng kẻ lừa sẽ dẫn đến đường đi sai
            if (solution1) {
                // Xác minh hiệu quả lừa: Nếu đặt decoy trước có bị kẹt không
                const trapEffective = validateDecoyTrap(decoy, pieceA, bigPiece, boardState);

                if (trapEffective) {
                    aiSolution = solution1;
                    aiSolution.difficulty = 'decoy-trap';
                    aiSolution.decoyInfo = {
                        decoyPiece: decoy.name,
                        correctPath: solution1.steps.map(s => s.pieceName).join('→'),
                        trapPath: `${decoy.name}Đặt trước sẽ bị kẹt`,
                        targetLines: targetLines
                    };

                    //console.log(`✅ Bẫy lừa thành công (lần ${attempt+1}) - Mồi nhử: ${decoy.name}`);
                    //console.log(`   Đường đi đúng: ${aiSolution.decoyInfo.correctPath}`);
                   // console.log(`   Đường đi bẫy: ${aiSolution.decoyInfo.trapPath}`);

                    return decoyCombo1;
                }
            }

            if (solution2) {
                const trapEffective = validateDecoyTrap(decoy, pieceB, bigPiece, boardState);

                if (trapEffective) {
                    aiSolution = solution2;
                    aiSolution.difficulty = 'decoy-trap';
                    aiSolution.decoyInfo = {
                        decoyPiece: decoy.name,
                        correctPath: solution2.steps.map(s => s.pieceName).join('→'),
                        trapPath: `${decoy.name}Đặt trước sẽ bị kẹt`
                    };

                   // console.log(`✅ Bẫy lừa thành công (lần ${attempt+1}) - Mồi nhử: ${decoy.name}`);
                    return decoyCombo2;
                }
            }
        }

        // Nếu không tìm thấy kẻ lừa, quay về chế độ kết hợp thường
        console.log('⚠️ Không tìm thấy kẻ lừa hợp lệ, sử dụng chế độ kết hợp thường');
        return hybridGeneration();
    }

    function validateDecoyTrap(decoy, otherPiece, bigPiece, board) {
        // Kiểm tra "đặt kẻ lừa trước" có dẫn đến không giải được

        // Thử tất cả vị trí đặt của kẻ lừa
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (!canPlaceOnBoard(decoy.s, r, c, board)) continue;

                const board1 = simulatePlace(decoy.s, r, c, board);
                const cleared1 = simulateLineClear(board1);

                // Kẻ lừa phải có thể xóa ít nhất 1 dòng (có vẻ hữu ích)
                const cleared1Count = getClearedLineCount(board1, cleared1);
                if (cleared1Count === 0) continue;

                // Kiểm tra sau khi xóa có khiến người chơi cảm thấy "khối lớn bây giờ có thể đặt rồi"
                const bigCanPlaceAfterDecoy = hasValidPlacement(bigPiece.s, cleared1);

                if (!bigCanPlaceAfterDecoy) continue; // Không có hiệu quả lừa

                // 🎭 Quan trọng: Mặc dù khối lớn "có vẻ" có thể đặt, nhưng nếu đặt trước sẽ dẫn đến không giải được sau

                // Thử đặt kẻ lừa trước, sau đó đặt khối lớn
                const allBigPos = findAllValidPositions(bigPiece.s, cleared1);

                for (let bigPos of allBigPos) {
                    const board2 = simulatePlace(bigPiece.s, bigPos.r, bigPos.c, cleared1);
                    const cleared2 = simulateLineClear(board2);

                    // Kiểm tra otherPiece còn lại có thể đặt không
                    const canPlaceOther = hasValidPlacement(otherPiece.s, cleared2);

                    if (!canPlaceOther) {
                        // ✅ Bẫy hoàn hảo: kẻ lừa→khối lớn sẽ dẫn đến otherPiece không thể đặt
                        //console.log(`   🎭 Đường đi bẫy: ${decoy.name}@${toNotation(r,c)} → ${bigPiece.name}@${toNotation(bigPos.r, bigPos.c)} → ${otherPiece.name} Không thể đặt`);
                        return true;
                    }
                }
            }
        }

        return false; // Không tìm thấy đường đi bẫy hợp lệ
    }

    // ===== Phương pháp 2: Phương pháp cấu trúc ngược (bản cải tiến)=====
    function constructChallengingPuzzle() {
        const maxAttempts = 100; // Tăng số lần thử

        for (let i = 0; i < maxAttempts; i++) {
            // Chọn ngẫu nhiên khối lớn
            const bigPiece = getRandomBigShape();

            // Tìm tất cả vị trí "chỉ thiếu 1-3 dòng là có thể đặt"
            const nearMisses = findNearMissPositions(bigPiece, boardState);

            if (nearMisses.length === 0) continue;

            // Chọn ngẫu nhiên một vị trí "gần đúng"
            const target = nearMisses[Math.floor(Math.random() * nearMisses.length)];

            // Thử tìm 2 khối nhỏ để xóa các dòng cản đường
            const solution = findTwoStepClear(target.blockingLines, boardState, bigPiece);

            if (solution) {
               // console.log(`✅ Cấu trúc ngược thành công (lần ${i+1}) - Cần xóa ${target.blockingLines.length} dòng`);
                return shuffle([solution.pieceA, solution.pieceB, bigPiece]);
            }
        }

        return null;
    }

    // Tìm tất cả vị trí "gần đúng có thể đặt"
    function findNearMissPositions(bigPiece, board) {
        const nearMisses = [];

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const blockingLines = getBlockingLines(bigPiece.s, r, c, board);

                // Chỉ bị 1-3 dòng cản mới tính là "gần đúng"
                if (blockingLines.length >= 1 && blockingLines.length <= 3) {
                    nearMisses.push({
                        r, c,
                        blockingLines: blockingLines,
                        blockCount: blockingLines.length
                    });
                }
            }
        }

        // Ưu tiên chọn vị trí "chỉ bị 1-2 dòng cản"
        nearMisses.sort((a, b) => a.blockCount - b.blockCount);

        return nearMisses;
    }

    // Tìm tất cả hàng/cột cản khối lớn
    function getBlockingLines(shape, r, c, board) {
        const blockingRows = new Set();
        const blockingCols = new Set();

        shape.forEach((row, i) => {
            row.forEach((val, j) => {
                if (!val) return;

                const nr = r + i;
                const nc = c + j;

                // Vượt ranh giới
                if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) {
                    if (nr >= 0 && nr < 8) blockingRows.add(nr);
                    if (nc >= 0 && nc < 8) blockingCols.add(nc);
                    return;
                }

                // Chạm ô đã lấp đầy
                if (board[nr][nc]) {
                    // Kiểm tra hàng này có gần đầy không (>=6 ô lấp đầy)
                    const rowFilled = board[nr].filter(v => v).length;
                    if (rowFilled >= 5) {
                        blockingRows.add(nr);
                    }

                    // Kiểm tra cột này có gần đầy không
                    const colFilled = board.map(row => row[nc]).filter(v => v).length;
                    if (colFilled >= 5) {
                        blockingCols.add(nc);
                    }
                }
            });
        });

        const lines = [];
        blockingRows.forEach(r => lines.push({ type: 'row', index: r }));
        blockingCols.forEach(c => lines.push({ type: 'col', index: c }));

        return lines;
    }

    // Tìm hai khối nhỏ để xóa các dòng cản đường
    function findTwoStepClear(blockingLines, board, bigPiece) {
        const smallShapes = allShapes.filter(s => s.s.flat().filter(v => v).length <= 3);

        // 🔧 Tăng số lần thử lên 200
        for (let attempt = 0; attempt < 200; attempt++) {
            const shapeA = cloneShape(smallShapes[Math.floor(Math.random() * smallShapes.length)]);
            const shapeB = cloneShape(smallShapes[Math.floor(Math.random() * smallShapes.length)]);

            // Thử tất cả vị trí đặt
            for (let r1 = 0; r1 < 8; r1++) {
                for (let c1 = 0; c1 < 8; c1++) {
                    if (!canPlaceOnBoard(shapeA.s, r1, c1, board)) continue;

                    const board1 = simulatePlace(shapeA.s, r1, c1, board);
                    const cleared1 = simulateLineClear(board1);

                    // A phải xóa ít nhất 1 dòng
                    if (boardsEqual(board1, cleared1)) continue;

                    for (let r2 = 0; r2 < 8; r2++) {
                        for (let c2 = 0; c2 < 8; c2++) {
                            if (!canPlaceOnBoard(shapeB.s, r2, c2, cleared1)) continue;

                            const board2 = simulatePlace(shapeB.s, r2, c2, cleared1);
                            const cleared2 = simulateLineClear(board2);

                            // Kiểm tra khối lớn bây giờ có thể đặt không
                            if (hasValidPlacement(bigPiece.s, cleared2)) {
                                // 🔧 Tìm tất cả vị trí có thể đặt (không chỉ vị trí đầu tiên)
                                const allBigPositions = findAllValidPositions(bigPiece.s, cleared2);

                                // 🔧 Ưu tiên chọn vị trí không chồng lặp
                                let bigPos = null;
                                for (let pos of allBigPositions) {
                                    const overlapsWithStep1 = checkOverlap(bigPiece.s, pos.r, pos.c, shapeA.s, r1, c1);
                                    const overlapsWithStep2 = checkOverlap(bigPiece.s, pos.r, pos.c, shapeB.s, r2, c2);

                                    if (!overlapsWithStep1 && !overlapsWithStep2) {
                                        bigPos = pos;
                                        break;  // Tìm thấy vị trí không chồng lặp, sử dụng ngay
                                    }
                                }

                                // Nếu tất cả vị trí đều chồng lặp, bỏ qua giải pháp này
                                if (!bigPos) {
                                    console.warn('⚠️ Tất cả vị trí khối lớn đều chồng với hai bước trước, bỏ qua');
                                    continue;
                                }

                                // Tính số dòng xóa
                                const cleared1Count = getClearedLineCount(board1, cleared1);
                                const cleared2Count = getClearedLineCount(board2, cleared2);

                                // Ghi lại giải pháp AI
                                aiSolution = {
                                    pieces: [
                                        { piece: cloneShape(shapeA), name: shapeA.name },
                                        { piece: cloneShape(shapeB), name: shapeB.name },
                                        { piece: cloneShape(bigPiece), name: bigPiece.name }
                                    ],
                                    steps: [
                                        {
                                            piece: cloneShape(shapeA),
                                            pieceName: shapeA.name,
                                            position: { row: r1, col: c1 },
                                            notation: toNotation(r1, c1),
                                            clearedLines: cleared1Count
                                        },
                                        {
                                            piece: cloneShape(shapeB),
                                            pieceName: shapeB.name,
                                            position: { row: r2, col: c2 },
                                            notation: toNotation(r2, c2),
                                            clearedLines: cleared2Count
                                        },
                                        {
                                            piece: cloneShape(bigPiece),
                                            pieceName: bigPiece.name,
                                            position: { row: bigPos.r, col: bigPos.c },
                                            notation: toNotation(bigPos.r, bigPos.c),
                                            clearedLines: 0
                                        }
                                    ],
                                    foundAt: new Date().toISOString(),
                                    difficulty: 'reverse-constructed'
                                };

                               // console.log('🤖 Giải pháp AI cấu trúc ngược:', aiSolution.steps.map(s =>
                                //    `${s.pieceName}@${s.notation}`
                              //  ).join(' → '));

                                return { pieceA: shapeA, pieceB: shapeB };
                            }
                        }
                    }
                }
            }
        }

        return null;
    }

    // 🆕 Tìm tất cả vị trí có thể đặt (không chỉ vị trí đầu tiên)
    function findAllValidPositions(shape, board) {
        const positions = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (canPlaceOnBoard(shape, r, c, board)) {
                    positions.push({ r, c });
                }
            }
        }
        return positions;
    }

    // 🆕 Kiểm tra hai khối tại vị trí chỉ định có chồng lên nhau không
    function checkOverlap(shape1, r1, c1, shape2, r2, c2) {
        const occupied1 = new Set();

        // Ghi lại tất cả ô do khối 1 chiếm
        shape1.forEach((row, i) => {
            row.forEach((val, j) => {
                if (val) {
                    occupied1.add(`${r1 + i},${c1 + j}`);
                }
            });
        });

        // Kiểm tra khối 2 có chiếm cùng ô không
        for (let i = 0; i < shape2.length; i++) {
            for (let j = 0; j < shape2[i].length; j++) {
                if (shape2[i][j]) {
                    const key = `${r2 + i},${c2 + j}`;
                    if (occupied1.has(key)) {
                        return true;  // Phát hiện chồng lặp
                    }
                }
            }
        }

        return false;  // Không chồng lặp
    }

    // ===== Phương pháp 3: Phương pháp tìm kiếm thuận (bản tối ưu của phương pháp gốc)=====
    function searchChallengingPuzzle() {
        const maxAttempts = 100;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const bigPiece = findUnplaceableBigShape();
            if (!bigPiece) continue;

            let smallPieces;
            if (attempt < 250) {
                smallPieces = getSmartSmallShapes(bigPiece, boardState);
            } else {
                smallPieces = [getRandomSmallShape(), getRandomSmallShape()];
            }

            if (canCreateSpaceFor(bigPiece, smallPieces, boardState)) {
                return shuffle([bigPiece, ...smallPieces]);
            }
        }
        return null;
    }

    // ===== Phương pháp 4: Chế độ kết hợp =====
    function hybridGeneration() {
        const base = constructChallengingPuzzle();
        if (!base) return null;

        const replaceIndex = Math.floor(Math.random() * 3);
        const alternatives = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= 1 && area <= 5;
        });

        for (let i = 0; i < 20; i++) {
            const newPiece = cloneShape(alternatives[Math.floor(Math.random() * alternatives.length)]);
            const testPieces = [...base];
            testPieces[replaceIndex] = newPiece;

            if (canSolveWithAnyOrder(testPieces, boardState)) {
                // Tìm ra giải pháp hoàn chỉnh
                const solution = findCompleteSolution(testPieces, boardState);
                if (solution) {
                    aiSolution = solution;
                    aiSolution.difficulty = 'hybrid';
                    //console.log('🤖 Chế độ kết hợp AI giải pháp:', solution.steps.map(s =>
                   //     `${s.pieceName}@${s.notation}`
                  //  ).join(' → '));
                }

              //  console.log('✅ Chế độ kết hợp: Biến đổi thành công');
                return testPieces;
            }
        }

        return base;
    }



    function tryPlaceAnywhere(shape, board) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (canPlaceOnBoard(shape, r, c, board)) {
                    const newBoard = simulatePlace(shape, r, c, board);
                    const cleared = simulateLineClear(newBoard);
                    return { board: cleared, pos: { r, c } };
                }
            }
        }
        return null;
    }

    // ===== Kiểm tra nhanh có thể giải được không =====
    function canSolveWithAnyOrder(pieces, board) {
        const permutations = [
            [0, 1, 2], [0, 2, 1],
            [1, 0, 2], [1, 2, 0],
            [2, 0, 1], [2, 1, 0]
        ];

        for (let perm of permutations) {
            let testBoard = cloneBoard(board);
            let success = true;

            for (let i of perm) {
                const placed = tryPlaceAnywhere(pieces[i].s, testBoard);
                if (!placed) {
                    success = false;
                    break;
                }
                testBoard = placed.board;
            }

            if (success) return true;
        }

        return false;
    }


    function findCompleteSolution(pieces, board) {
        const permutations = [
            [0, 1, 2], [0, 2, 1],
            [1, 0, 2], [1, 2, 0],
            [2, 0, 1], [2, 1, 0]
        ];

        for (let perm of permutations) {
            const result = dfsSearch(pieces, perm, board, 0, []);
            if (result) {
                return {
                    pieces: pieces.map(p => ({ piece: cloneShape(p), name: p.name })),
                    steps: result,
                    foundAt: new Date().toISOString(),
                    difficulty: 'smart-random'
                };
            }
        }

        return null;
    }

    // 🆕 Tìm kiếm theo độ sâu ưu tiên
    function dfsSearch(pieces, perm, board, depth, steps) {
        // Đã đặt hết tất cả các khối
        if (depth === perm.length) {
            return steps;
        }

        const pieceIdx = perm[depth];
        const piece = pieces[pieceIdx];
        const allPositions = findAllValidPositions(piece.s, board);

        // 🔥 Duyệt qua tất cả vị trí, không chỉ vị trí đầu tiên
        for (let pos of allPositions) {
            const board1 = simulatePlace(piece.s, pos.r, pos.c, board);
            const cleared1 = simulateLineClear(board1);
            const clearedCount = getClearedLineCount(board1, cleared1);

            const newStep = {
                piece: cloneShape(piece),
                pieceName: piece.name,
                position: { row: pos.r, col: pos.c },
                notation: toNotation(pos.r, pos.c),
                clearedLines: clearedCount
            };

            // 🔥 Tìm kiếm đệ quy các khối còn lại
            const result = dfsSearch(pieces, perm, cleared1, depth + 1, [...steps, newStep]);

            if (result) {
                return result;  // ← Tìm thấy giải pháp, trả về ngay lập tức
            }
        }

        return null;  // ← Đã thử tất cả vị trí, không tìm thấy
    }


    // 🆕 Tìm khối đánh lừa
    function findDecoyPiece(bigPiece, targetLines, board, existingPieces, baseSolution) {
        const candidates = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= 2 && area <= 4; // Khối loại trung nhỏ
        });

        // Xáo trộn ngẫu nhiên ứng viên
        shuffle(candidates);

        for (let candidate of candidates.slice(0, 15)) { // Chỉ kiểm tra 15 cái đầu tiên
            const decoy = cloneShape(candidate);

            // Kiểm tra kẻ lừa có khác với các khối hiện có không
            if (existingPieces.some(p => p.name === decoy.name)) continue;

            // Kiểm tra kẻ lừa có thể xóa ít nhất 1 dòng/cột mục tiêu
            let canClearTarget = false;

            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (!canPlaceOnBoard(decoy.s, r, c, board)) continue;

                    const testBoard = simulatePlace(decoy.s, r, c, board);

                    // Kiểm tra có xóa được dòng mục tiêu
                    for (let targetRow of targetLines.rows || []) {
                        if (testBoard[targetRow].every(v => v)) {
                            canClearTarget = true;
                            break;
                        }
                    }

                    // Kiểm tra có xóa được cột mục tiêu
                    for (let targetCol of targetLines.cols || []) {
                        if (testBoard.every(row => row[targetCol])) {
                            canClearTarget = true;
                            break;
                        }
                    }

                    if (canClearTarget) break;
                }
                if (canClearTarget) break;
            }

            if (canClearTarget) {
                return decoy;
            }
        }

        return null;
    }

    function generateChallengingPieces() {
        const density = getBoardDensity();

        // Lựa chọn chiến lược theo mật độ
        const strategies = getStrategiesByDensity(density);

        // Chọn chiến lược ngẫu nhiên theo trọng số
        const strategy = weightedRandom(strategies);
        //console.log(`🎲 Sử dụng chiến lược: ${strategy.name} (mật độ${(density*100).toFixed(1)}%)`);

        const result = strategy.method();

        // Nếu thất bại, thử chiến lược dự phòng
        if (!result) {
            //console.log(`⚠️ ${strategy.name} thất bại, thử chiến lược dự phòng`);
            for (let s of strategies) {
                if (s === strategy) continue;
                const backup = s.method();
                if (backup) {
                   // console.log(`✅ Chiến lược dự phòng thành công: ${s.name}`);
                    return backup;
                }
            }
        }

        return result;
    }

    // Tìm một khối lớn không thể đặt được
    function findUnplaceableBigShape() {
        const bigShapes = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area >= 5; // 5 ô trở lên
        });

        shuffle(bigShapes);

        for(let shape of bigShapes) {
            if(!hasValidPlacement(shape.s, boardState)) {
                return cloneShape(shape);
            }
        }

        return null;
    }

    // Tìm thấy hàm canCreateSpaceFor gốc, thay thế toàn bộ bằng:

    // Tìm thấy hàm canCreateSpaceFor() gốc, thay thế bằng phiên bản tối ưu này:

    function canCreateSpaceFor(bigPiece, smallPieces, board) {
        const [piece1, piece2] = smallPieces;
        let checkedPositions = 0;
        const maxChecks = 800; // Nâng giới hạn kiểm tra (vì hiện tại có lựa chọn thông minh, dễ thành công hơn)

        // ===== Tối ưu: Ưu tiên kiểm tra "khu vực đông đúc" =====
        const hotspots = findHotspots(board);

        // Kiểm tra khu vực nóng trước
        for(let hotspot of hotspots) {
            const result = tryPlaceInArea(piece1, piece2, bigPiece, board, hotspot, maxChecks - checkedPositions);
            checkedPositions += result.checked;

            if(result.success) return true;
            if(checkedPositions > maxChecks) return false;
        }

        // Nếu khu vực nóng không tìm thấy, tìm kiếm toàn cục
        const result = tryPlaceInArea(piece1, piece2, bigPiece, board, {r: 0, c: 0, size: 8}, maxChecks - checkedPositions);
        return result.success;
    }

    // Tìm ra "khu vực đông đúc" (ưu tiên thử ở những nơi này)
    function findHotspots(board) {
        const hotspots = [];

        // Chia bàn cờ thành 4 khu vực, tìm ra khu đông đúc nhất
        const regions = [
            {r: 0, c: 0, size: 4},
            {r: 0, c: 4, size: 4},
            {r: 4, c: 0, size: 4},
            {r: 4, c: 4, size: 4}
        ];

        const scored = regions.map(region => {
            let density = 0;
            for(let r = region.r; r < region.r + region.size; r++) {
                for(let c = region.c; c < region.c + region.size; c++) {
                    if(board[r][c]) density++;
                }
            }
            return { ...region, density };
        });

        // Sắp xếp theo mật độ, ưu tiên kiểm tra khu vực đông đúc nhất
        scored.sort((a, b) => b.density - a.density);

        return scored;
    }

    // Thử đặt trong khu vực chỉ định
    function tryPlaceInArea(piece1, piece2, bigPiece, board, area, maxChecks) {
        let checked = 0;

        const startR1 = Math.max(0, area.r - 1);
        const endR1 = Math.min(8, area.r + area.size + 1);
        const startC1 = Math.max(0, area.c - 1);
        const endC1 = Math.min(8, area.c + area.size + 1);

        for(let r1 = startR1; r1 < endR1; r1++) {
            for(let c1 = startC1; c1 < endC1; c1++) {
                if(checked++ > maxChecks) return { success: false, checked };
                if(!canPlaceOnBoard(piece1.s, r1, c1, board)) continue;

                const board1 = simulatePlace(piece1.s, r1, c1, board);
                const cleared1 = simulateLineClear(board1);

                const cleared1Count = getClearedLineCount(board1, cleared1);
                if(cleared1Count === 0) continue;

                for(let r2 = 0; r2 < 8; r2++) {
                    for(let c2 = 0; c2 < 8; c2++) {
                        if(checked++ > maxChecks) return { success: false, checked };
                        if(!canPlaceOnBoard(piece2.s, r2, c2, cleared1)) continue;

                        const board2 = simulatePlace(piece2.s, r2, c2, cleared1);
                        const cleared2 = simulateLineClear(board2);

                        // 🔧 Tìm tất cả vị trí có thể đặt (không chỉ vị trí đầu tiên)
                        const allBigPositions = findAllValidPositions(bigPiece.s, cleared2);

                        // 🔧 Ưu tiên chọn vị trí không chồng lặp
                        let bigPos = null;
                        for (let pos of allBigPositions) {
                            const overlapsWithStep1 = checkOverlap(bigPiece.s, pos.r, pos.c, piece1.s, r1, c1);
                            const overlapsWithStep2 = checkOverlap(bigPiece.s, pos.r, pos.c, piece2.s, r2, c2);

                            if (!overlapsWithStep1 && !overlapsWithStep2) {
                                bigPos = pos;
                                break;  // Tìm thấy vị trí không chồng lặp, sử dụng ngay
                            }
                        }

                        // Nếu tất cả vị trí đều chồng lặp, bỏ qua giải pháp này
                        if (!bigPos) {
                            continue;
                        }

                        // Ghi lại giải pháp AI
                        const cleared2Count = getClearedLineCount(board2, cleared2);
                        aiSolution = {
                            pieces: [
                                { piece: cloneShape(piece1), name: piece1.name },
                                { piece: cloneShape(piece2), name: piece2.name },
                                { piece: cloneShape(bigPiece), name: bigPiece.name }
                            ],
                            steps: [
                                {
                                    piece: cloneShape(piece1),
                                    pieceName: piece1.name,
                                    position: { row: r1, col: c1 },
                                    notation: toNotation(r1, c1),
                                    clearedLines: cleared1Count
                                },
                                {
                                    piece: cloneShape(piece2),
                                    pieceName: piece2.name,
                                    position: { row: r2, col: c2 },
                                    notation: toNotation(r2, c2),
                                    clearedLines: cleared2Count
                                },
                                {
                                    piece: cloneShape(bigPiece),
                                    pieceName: bigPiece.name,
                                    position: { row: bigPos.r, col: bigPos.c },
                                    notation: toNotation(bigPos.r, bigPos.c),
                                    clearedLines: 0
                                }
                            ],
                            foundAt: new Date().toISOString(),
                            difficulty: 'hard'
                        };

                        //console.log('🤖 Tìm kiếm thuận AI giải pháp đã ghi lại:', aiSolution.steps.map(s =>
                           // `${s.pieceName}@${s.notation}`
                       // ).join(' → '));

                        return { success: true, checked };
                    }
                }
            }
        }

        return { success: false, checked };
    }

    // Tính số dòng xóa
    function getClearedLineCount(boardBefore, boardAfter) {
        let count = 0;

        // Kiểm tra hàng
        for(let r = 0; r < 8; r++) {
            const wasFull = boardBefore[r].every(v => v);
            const nowEmpty = boardAfter[r].every(v => !v);
            if(wasFull && nowEmpty) count++;
        }

        // Kiểm tra cột
        for(let c = 0; c < 8; c++) {
            const wasFull = boardBefore.every(row => row[c]);
            const nowEmpty = boardAfter.every(row => !row[c]);
            if(wasFull && nowEmpty) count++;
        }

        return count;
    }

    // ===== Hệ thống tạo bảo đảm nhanh chóng =====
    function generateSimplePieces() {
        const maxAttempts = 50;

        for(let attempt = 0; attempt < maxAttempts; attempt++) {
            const pieces = [
                cloneShape(allShapes[Math.floor(Math.random() * allShapes.length)]),
                cloneShape(allShapes[Math.floor(Math.random() * allShapes.length)]),
                cloneShape(allShapes[Math.floor(Math.random() * allShapes.length)])
            ];

            const solution = findCompleteSolution(pieces, boardState);
            if (solution) {
                aiSolution = solution;
                aiSolution.difficulty = 'simple';
                return pieces;
            }
        }

        // ===== Bảo đảm nhanh: Phương pháp tạo ba bước =====
        return getFastGuaranteedPieces();
    }

    // Thêm: Phương pháp tạo ba bước nhanh
    function getFastGuaranteedPieces() {
       // console.log('🚀 Khởi động tạo bảo đảm nhanh...');

        // Bước 1: Tạo một khối có thể xóa hàng/cột
        const piece1Result = generateLineClearingPiece(boardState);
        if (!piece1Result) {
            return getEmergencyPieces(); // Phương án khẩn cấp
        }

        const piece1 = piece1Result.piece;
        const boardAfterPiece1 = piece1Result.boardAfter;
        const step1 = piece1Result.step;

        // Bước 2: Đặt một khối lớn vào không gian sau khi xóa (hoặc bất kỳ khối nào có thể đặt)
        const piece2Result = generateFittingPiece(boardAfterPiece1, true);
        const piece2 = piece2Result.piece;
        const boardAfterPiece2 = piece2Result.boardAfter;
        const step2 = piece2Result.step;

        // Step 3: Tạo khối cuối cùng dựa trên không gian còn lại
        const piece3Result = generateFittingPiece(boardAfterPiece2, false);
        const piece3 = piece3Result.piece;
        const step3 = piece3Result.step;

        // Ghi lại giải pháp
        aiSolution = {
            pieces: [piece1, piece2, piece3].map(p => ({ piece: cloneShape(p), name: p.name })),
            steps: [step1, step2, step3],
            foundAt: new Date().toISOString(),
            difficulty: 'fast-guaranteed'
        };

        //console.log('✅ Bảo đảm nhanh hoàn thành:', [piece1.name, piece2.name, piece3.name]);
        return [piece1, piece2, piece3];
    }

    // Tạo khối có thể xóa hàng/cột
    function generateLineClearingPiece(board) {
        // Tìm ra hàng/cột gần hoàn chỉnh nhất
        const almostFullLines = findAlmostFullLines(board);

        if (almostFullLines.rows.length === 0 && almostFullLines.cols.length === 0) {
            // Nếu không có hàng/cột gần đầy, tìm bất kỳ khối nhỏ nào có thể đặt
            return generateAnyPlaceablePiece(board);
        }

        // Thử tìm một khối để hoàn thành dòng này
        const smallShapes = allShapes.filter(s => s.s.flat().filter(v => v).length <= 4);

        for (let shape of smallShapes) {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (!canPlaceOnBoard(shape.s, r, c, board)) continue;

                    const testBoard = simulatePlace(shape.s, r, c, board);
                    const cleared = countClearedLines(testBoard);

                    if (cleared > 0) {
                        const finalBoard = simulateLineClear(testBoard);
                        return {
                            piece: cloneShape(shape),
                            boardAfter: finalBoard,
                            step: {
                                piece: cloneShape(shape),
                                pieceName: shape.name,
                                position: { row: r, col: c },
                                notation: toNotation(r, c),
                                clearedLines: cleared
                            }
                        };
                    }
                }
            }
        }

        // Nếu không tìm được khối có thể xóa, tìm bất kỳ khối nào có thể đặt
        return generateAnyPlaceablePiece(board);
    }

    // Tìm ra các hàng/cột gần đầy
    function findAlmostFullLines(board) {
        const result = { rows: [], cols: [] };

        // Kiểm tra hàng (ít nhất 6 ô đầy)
        for (let r = 0; r < 8; r++) {
            const filled = board[r].filter(v => v).length;
            if (filled >= 6) {
                result.rows.push({ index: r, filled: filled });
            }
        }

        // Kiểm tra cột (ít nhất 6 ô đầy)
        for (let c = 0; c < 8; c++) {
            const filled = board.filter(row => row[c]).length;
            if (filled >= 6) {
                result.cols.push({ index: c, filled: filled });
            }
        }

        // Sắp xếp theo mức độ gần đầy
        result.rows.sort((a, b) => b.filled - a.filled);
        result.cols.sort((a, b) => b.filled - a.filled);

        return result;
    }

    // Tính sẽ xóa bao nhiêu dòng
    function countClearedLines(board) {
        let count = 0;

        // Kiểm tra hàng
        for (let r = 0; r < 8; r++) {
            if (board[r].every(v => v)) count++;
        }

        // Kiểm tra cột
        for (let c = 0; c < 8; c++) {
            if (board.every(row => row[c])) count++;
        }

        return count;
    }

    // Tạo khối phù hợp với bàn cờ hiện tại
    function generateFittingPiece(board, preferLarge) {
        const emptyCount = board.flat().filter(v => !v).length;

        // Chọn khối ứng viên dựa trên kích thước không gian
        let candidates;
        if (preferLarge && emptyCount >= 9) {
            candidates = allShapes.filter(s => s.s.flat().filter(v => v).length >= 4);
        } else if (emptyCount >= 4) {
            candidates = allShapes.filter(s => {
                const size = s.s.flat().filter(v => v).length;
                return size >= 2 && size <= 4;
            });
        } else {
            candidates = allShapes.filter(s => s.s.flat().filter(v => v).length <= 2);
        }

        // Thử ngẫu nhiên các khối ứng viên
        const shuffled = candidates.sort(() => Math.random() - 0.5);

        for (let shape of shuffled) {
            const placement = tryPlaceAnywhere(shape.s, board);
            if (placement) {
                return {
                    piece: cloneShape(shape),
                    boardAfter: placement.board,
                    step: {
                        piece: cloneShape(shape),
                        pieceName: shape.name,
                        position: placement.pos,
                        notation: toNotation(placement.pos.r, placement.pos.c),
                        clearedLines: 0
                    }
                };
            }
        }

        // Nếu tất cả đều không đặt được, dùng khối nhỏ nhất
        return generateAnyPlaceablePiece(board);
    }

    // Tạo bất kỳ khối nào có thể đặt (đây là biện pháp cuối cùng)
    function generateAnyPlaceablePiece(board) {
        const tinyShapes = allShapes.filter(s => s.s.flat().filter(v => v).length <= 2);

        for (let shape of tinyShapes) {
            const placement = tryPlaceAnywhere(shape.s, board);
            if (placement) {
                return {
                    piece: cloneShape(shape),
                    boardAfter: placement.board,
                    step: {
                        piece: cloneShape(shape),
                        pieceName: shape.name,
                        position: placement.pos,
                        notation: toNotation(placement.pos.r, placement.pos.c),
                        clearedLines: 0
                    }
                };
            }
        }

        return null;
    }

    // Phương án khẩn cấp: Tìm bất kỳ 3 khối nào có thể đặt
    function getEmergencyPieces() {
       // console.warn('⚠️ Sử dụng phương án khẩn cấp');

        const pieces = [];
        let testBoard = cloneBoard(boardState);
        const steps = [];

        for (let i = 0; i < 3; i++) {
            const result = generateAnyPlaceablePiece(testBoard);
            if (!result) {
                showNotification('Bàn cờ đã đầy, trò chơi kết thúc!', 'error', 0);
                return null;
            }

            pieces.push(result.piece);
            testBoard = result.boardAfter;
            steps.push(result.step);
        }

        aiSolution = {
            pieces: pieces.map(p => ({ piece: cloneShape(p), name: p.name })),
            steps: steps,
            foundAt: new Date().toISOString(),
            difficulty: 'emergency'
        };

        return pieces;
    }
    // ===== Hệ thống lựa chọn khối nhỏ thông minh =====

    // Phân tích cần xóa những hàng/cột nào mới có thể đặt khối lớn
    function analyzeRequiredClears(bigPiece, board) {
        const lines = { rows: [], cols: [] };

        // Tìm ra "nếu xóa hàng này, khối lớn mới đặt được" hàng
        for(let r = 0; r < 8; r++) {
            const testBoard = cloneBoard(board);
            testBoard[r] = Array(8).fill(0); // Làm trống hàng này

            if(hasValidPlacement(bigPiece.s, testBoard)) {
                lines.rows.push(r);
            }
        }

        // Tìm ra "nếu xóa cột này, khối lớn mới đặt được" cột
        for(let c = 0; c < 8; c++) {
            const testBoard = cloneBoard(board);
            testBoard.forEach(row => row[c] = 0); // Làm trống cột này

            if(hasValidPlacement(bigPiece.s, testBoard)) {
                lines.cols.push(c);
            }
        }

        return lines;
    }

    // Tính "điểm tiềm năng xóa" của khối
    function calculateClearPotential(shapeObj, targetLines, board) {
        let score = 0;

        // Mô phỏng đặt tại tất cả vị trí, tính có thể kích hoạt bao nhiêu việc xóa hàng/cột mục tiêu
        for(let r = 0; r < boardSize; r++) {
            for(let c = 0; c < boardSize; c++) {
                if(!canPlaceOnBoard(shapeObj.s, r, c, board)) continue;

                const testBoard = simulatePlace(shapeObj.s, r, c, board);

                // Kiểm tra sẽ xóa những hàng mục tiêu nào
                for(let targetRow of targetLines.rows) {
                    if(testBoard[targetRow].every(v => v)) {
                        score += 10; // Có thể xóa hàng mục tiêu, điểm cao!
                    }
                }

                // Kiểm tra sẽ xóa những cột mục tiêu nào
                for(let targetCol of targetLines.cols) {
                    if(testBoard.every(row => row[targetCol])) {
                        score += 10; // Có thể xóa cột mục tiêu, điểm cao!
                    }
                }

                // Có thể xóa bất kỳ hàng/cột nào đều được thưởng điểm
                for(let checkR = 0; checkR < boardSize; checkR++) {
                    if(testBoard[checkR].every(v => v)) score += 2;
                }
                for(let checkC = 0; checkC < boardSize; checkC++) {
                    if(testBoard.every(row => row[checkC])) score += 2;
                }
            }
        }

        return score;
    }

    // Lựa chọn thông minh các khối nhỏ
    function getSmartSmallShapes(bigPiece, board) {
        const targetLines = analyzeRequiredClears(bigPiece, board);
        const totalLines = targetLines.rows.length + targetLines.cols.length;

        // Thất bại nhanh
        if(totalLines > 5 || totalLines === 0) {
            return [getRandomSmallShape(), getRandomSmallShape()];
        }

        const smallShapes = allShapes.filter(s => {
            const area = s.s.flat().filter(v => v).length;
            return area <= 3;
        });

        const scored = smallShapes.map(shape => ({
            shape: shape,
            score: calculateClearPotential(shape, targetLines, board)
        }));

        scored.sort((a, b) => b.score - a.score);
        const topCandidates = scored.slice(0, Math.max(6, Math.floor(scored.length * 0.3)));

        if(topCandidates.length === 0 || topCandidates[0].score === 0) {
            return [getRandomSmallShape(), getRandomSmallShape()];
        }

        const piece1 = cloneShape(topCandidates[0].shape);
        const piece2Index = Math.floor(Math.random() * Math.min(5, topCandidates.length));
        const piece2 = cloneShape(topCandidates[piece2Index].shape);

        return [piece1, piece2];
    }

    function performInitialStateAIAnalysis(initialBoardState, savedPieces) {
        console.log('=== Phân tích AI trạng thái khởi tạo bắt đầu ===');
        console.log('📊 Sử dụng bảng cờ lúc bắt đầu lượt:', initialBoardState);
        console.log('📊 Sử dụng các khối lúc bắt đầu lượt:', savedPieces);

        if (!initialBoardState || !savedPieces || savedPieces.length === 0) {
            console.error("❌ Thiếu dữ liệu trạng thái khởi tạo!");
            return null;
        }

        // Chuyển đổi định dạng savedPieces cho phù hợp yêu cầu phân tích
        const currentPieces = savedPieces.map((p, idx) => ({
            id: 'initial-piece-' + idx,
            shape: p.shape,
            color: p.color
        }));

        console.log('✅ Các khối sau chuyển đổi:', currentPieces);

        // Tìm kiếm lời giải (dùng hàm toàn cục _permutations và _solveDFS)
        console.log('🔍 Bắt đầu liệt kê, tổng cộng', _permutations(currentPieces).length, 'cách sắp xếp');
        let finalSteps = null;
        const allOrders = _permutations(currentPieces);

        for (let i = 0; i < allOrders.length; i++) {
            console.log(`Thử cách ${i+1}/${allOrders.length}`);
            finalSteps = _solveDFS(initialBoardState, allOrders[i]);
            if (finalSteps) {
                console.log('✅ Tìm thấy giải pháp hoàn hảo!');
                break;
            }
        }

        // ✅ Nếu không tìm thấy giải pháp, trực tiếp trả về null (biểu thị không có lời giải)
        if (!finalSteps || finalSteps.length === 0) {
            console.log('❌ Liệt kê tất cả hoán vị không có lời giải');
            finalSteps = null;
        }

        console.log('=== Phân tích AI trạng thái khởi tạo hoàn thành ===');
        console.log('Giải pháp cuối cùng:', finalSteps);

        return finalSteps;
    }

    function _permutations(arr) {
        if (arr.length <= 1) return [arr];
        let res = [];
        for (let i = 0; i < arr.length; i++) {
            let rest = _permutations(arr.slice(0, i).concat(arr.slice(i + 1)));
            rest.forEach(r => res.push([arr[i], ...r]));
        }
        return res;
    }

    function _solveDFS(board, pieces, steps = []) {
        if (pieces.length === 0) return steps;
        const p = pieces[0];
        const rows = p.shape.length;
        const cols = p.shape[0].length;
        for (let r = 0; r <= 8 - rows; r++) {
            for (let c = 0; c <= 8 - cols; c++) {
                if (canPlaceOnBoard(p.shape, r, c, board)) {
                    let nextBoard = simulatePlace(p.shape, r, c, board);
                    nextBoard = simulateLineClear(nextBoard);
                    const result = _solveDFS(nextBoard, pieces.slice(1), [
                        ...steps,
                        {
                            r, c,
                            shape: p.shape,
                            color: p.color,
                            piece: {s: p.shape},
                            position: {row: r, col: c},
                            pieceName: `Khối ${steps.length + 1}`,
                            notation: `(${r},${c})`
                        }
                    ]);
                    if (result) return result;
                }
            }
        }
        return null;
    }
