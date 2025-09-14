class MagicCupGame {
    constructor() {
        // 다양한 성배 조합 모드 (1-10 범위)
        this.cupModes = {
            classic: { name: "밸런스", capacities: [3, 6, 8], description: "균형잡힌 중간 난이도" },
            prime: { name: "소수 마법", capacities: [2, 5, 7], description: "소수의 신비로운 조합" },
            even: { name: "짝수 하모니", capacities: [2, 4, 10], description: "짝수의 조화로운 조합" },
            starter: { name: "입문자", capacities: [1, 4, 9], description: "쉽게 시작하는 조합" },
            expert: { name: "마스터", capacities: [3, 7, 10], description: "도전적인 고급 조합" }
        };
        
        this.currentMode = 'classic';
        this.cupCapacities = this.cupModes[this.currentMode].capacities;
        this.cupAmounts = [0, 0, 0]; // 현재 각 컵에 들어있는 양
        this.targetBowlAmount = 0; // 목표 그릇에 들어있는 양
        this.currentTarget = 1;
        this.score = 0;
        this.level = 1;
        this.maxLevel = 10;
        
        // 마법 아이템 시스템
        this.magicItems = {
            decrease: 3, // -1 아이템 개수
            increase: 3  // +1 아이템 개수
        };
        
        // 오디오 컨텍스트 초기화
        this.audioContext = null;
        this.initAudio();
        
        // 각 숫자별 해답 (최적화된 단계들)
        this.solutions = {
            1: [
                { action: 'fill', cup: 1 }, // 3리터 컵을 가득 채움
                { action: 'pour', from: 1, to: 2 }, // 3→5 (5리터 컵에 3리터 들어감)
                { action: 'fill', cup: 1 }, // 3리터 컵을 다시 가득 채움
                { action: 'pour', from: 1, to: 2 }, // 3→5 (5리터 컵이 가득 차고 3리터 컵에 1리터 남음)
            ],
            2: [
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 1 }, // 5→3 (3리터 컵이 가득 차고 5리터 컵에 2리터 남음)
            ],
            3: [
                { action: 'fill', cup: 1 }, // 3리터 컵을 가득 채움
            ],
            4: [
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 1 }, // 5→3 (2리터 남음)
                { action: 'empty', cup: 1 }, // 3리터 컵 비우기
                { action: 'pour', from: 2, to: 1 }, // 2리터를 3리터 컵으로 옮김
                { action: 'fill', cup: 2 }, // 5리터 컵을 다시 가득 채움
                { action: 'pour', from: 2, to: 1 }, // 5→3 (1리터만 들어가고 4리터 남음)
            ],
            5: [
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
            ],
            6: [
                { action: 'fill', cup: 1 }, // 3리터 컵을 가득 채움
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 1, to: 3 }, // 3→8 
                { action: 'pour', from: 2, to: 3 }, // 5→8 (총 8리터가 됨)
                { action: 'pour', from: 3, to: 2 }, // 8→5 (5리터만 들어가고 3리터 남음, 하지만 우리는 6이 필요)
                { action: 'empty', cup: 2 }, // 5리터 컵 비우기
                { action: 'pour', from: 3, to: 2 }, // 3→5 (3리터가 5리터 컵으로)
                { action: 'fill', cup: 1 }, // 3리터 컵을 가득 채움
                { action: 'pour', from: 1, to: 2 }, // 3→5 (총 6리터)
            ],
            7: [
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8
                { action: 'fill', cup: 2 }, // 5리터 컵을 다시 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8 (3리터만 들어가고 2리터 남음)
                { action: 'empty', cup: 3 }, // 8리터 컵 비우기
                { action: 'pour', from: 2, to: 3 }, // 2→8
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8 (총 7리터)
            ],
            8: [
                { action: 'fill', cup: 3 }, // 8리터 컵을 가득 채움
            ],
            9: [
                { action: 'fill', cup: 1 }, // 3리터 컵을 가득 채움
                { action: 'pour', from: 1, to: 3 }, // 3→8
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8 (총 8리터가 됨)
                { action: 'fill', cup: 2 }, // 5리터 컵을 다시 가득 채움
                { action: 'pour', from: 2, to: 1 }, // 5→3 (3리터만 들어가고 2리터 남음)
                { action: 'empty', cup: 1 }, // 3리터 컵 비우기
                { action: 'pour', from: 2, to: 1 }, // 2→3
                { action: 'pour', from: 3, to: 2 }, // 8→5 (5리터만 들어가고 3리터 남음)
                { action: 'pour', from: 2, to: 3 }, // 5→8 (8리터가 됨)
                { action: 'pour', from: 1, to: 3 }, // 2→8 (10리터가 되지만 8리터 용량 초과)
                // 다시 계산 필요
            ],
            10: [
                { action: 'fill', cup: 2 }, // 5리터 컵을 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8
                { action: 'fill', cup: 2 }, // 5리터 컵을 다시 가득 채움
                { action: 'pour', from: 2, to: 3 }, // 5→8 (3리터만 들어가고 2리터 남음)
                { action: 'pour', from: 3, to: 1 }, // 8→3 (3리터만 들어가고 5리터 남음)
                { action: 'pour', from: 1, to: 2 }, // 3→5 (총 5리터)
                { action: 'pour', from: 3, to: 1 }, // 5→3 (3리터만 들어가고 2리터 남음)
                { action: 'pour', from: 1, to: 2 }, // 3→5 (총 8리터)
                { action: 'pour', from: 3, to: 1 }, // 2→3 (2리터)
                { action: 'pour', from: 2, to: 3 }, // 8→8은 불가능하므로 다시 계산
            ]
        };

        // 모드별 해답 시스템
        this.solutionsByMode = {
            classic: this.getClassicSolutions(),
            prime: this.getPrimeSolutions(),
            even: this.getEvenSolutions(),
            starter: this.getStarterSolutions(),
            expert: this.getExpertSolutions()
        };
        
        this.solutions = this.solutionsByMode[this.currentMode];

        // 마법사 대사 목록
        this.wizardPhrases = {
            welcome: "환영합니다! 마법의 성배로 모든 숫자를 만들어보세요!",
            success: ["훌륭합니다! 당신은 진정한 마법사군요!", "놀라운 실력이에요!", "완벽해요! 다음 단계로 가봅시다!"],
            hint: "힌트가 필요하신가요? 마법 아이템도 활용해보세요!",
            magic_item: ["마법 아이템을 현명하게 사용하세요!", "마법의 힘이 도움이 될 거예요!", "필요할 때만 사용하는 것이 좋습니다!"],
            level_up: "새로운 도전이 시작됩니다! 화이팅!",
            final: "모든 단계를 완료하셨습니다! 당신은 진정한 마법의 성배 마스터입니다!"
        };

        this.init();
    }

    getClassicSolutions() {
        // 4, 7, 10 조합
        return {
            1: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            2: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            3: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            4: [{ action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            5: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            6: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            7: [{ action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }],
            8: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            9: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            10: [{ action: 'fill', cup: 3 }, { action: 'pourToTarget', from: 3 }]
        };
    }

    getPrimeSolutions() {
        // 3, 7, 11 조합
        return {
            1: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            2: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            3: [{ action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            4: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            5: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            6: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            7: [{ action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }],
            8: [{ action: 'fill', cup: 3 }, { action: 'pour', from: 3, to: 1 }, { action: 'pour', from: 3, to: 2 }, { action: 'pourToTarget', from: 2 }],
            9: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            10: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }]
        };
    }

    getEvenSolutions() {
        // 2, 6, 12 조합
        return {
            1: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 1 }],
            2: [{ action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            3: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 1 }],
            4: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            5: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            6: [{ action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }],
            7: [{ action: 'fill', cup: 2 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 2 }, { action: 'pourToTarget', from: 1 }],
            8: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }],
            9: [{ action: 'fill', cup: 2 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 2 }, { action: 'pourToTarget', from: 1 }],
            10: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }]
        };
    }

    getStarterSolutions() {
        // 1, 5, 9 조합
        return {
            1: [{ action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            2: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            3: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            4: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            5: [{ action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }],
            6: [{ action: 'fill', cup: 2 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 2 }, { action: 'pourToTarget', from: 1 }],
            7: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }],
            8: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }],
            9: [{ action: 'fill', cup: 3 }, { action: 'pourToTarget', from: 3 }],
            10: [{ action: 'fill', cup: 2 }, { action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }]
        };
    }

    getExpertSolutions() {
        // 3, 8, 13 조합
        return {
            1: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            2: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            3: [{ action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            4: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            5: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            6: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            7: [{ action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 2 }],
            8: [{ action: 'fill', cup: 2 }, { action: 'pourToTarget', from: 2 }],
            9: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'fill', cup: 1 }, { action: 'pourToTarget', from: 1 }],
            10: [{ action: 'fill', cup: 1 }, { action: 'fill', cup: 2 }, { action: 'pour', from: 2, to: 1 }, { action: 'pourToTarget', from: 1 }, { action: 'pourToTarget', from: 2 }]
        };
    }

    changeMode(newMode) {
        if (this.cupModes[newMode]) {
            this.currentMode = newMode;
            this.cupCapacities = this.cupModes[newMode].capacities;
            this.solutions = this.solutionsByMode[newMode];
            this.resetGame();
            this.updateDisplay();
            this.updateModeButtons();
            this.updateWizardSpeech('welcome', `${this.cupModes[newMode].name} 모드를 선택했습니다! ${this.cupModes[newMode].description}`);
            this.showMessage(`${this.cupModes[newMode].name} 모드로 변경되었습니다!`, "info");
            this.playSound('magic', 0, 0.6);
        }
    }

    updateModeButtons() {
        // 모든 모드 버튼의 active 클래스 제거
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        // 현재 모드 버튼에 active 클래스 추가
        const currentBtn = document.getElementById(`mode-${this.currentMode}`);
        if (currentBtn) {
            currentBtn.classList.add('active');
        }
    }

    resetGame() {
        this.cupAmounts = [0, 0, 0];
        this.targetBowlAmount = 0;
        this.currentTarget = 1;
        this.level = 1;
        this.score = 0;
        this.magicItems = { decrease: 3, increase: 3 };
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('오디오가 지원되지 않는 브라우저입니다.');
        }
    }

    playSound(type, frequency = 440, duration = 0.3) {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch(type) {
            case 'pour':
                // 물 붓는 소리 (주파수 변화)
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + duration);
                oscillator.type = 'sawtooth';
                break;
            case 'fill':
                // 채우는 소리 (상승하는 톤)
                oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + duration);
                oscillator.type = 'sine';
                break;
            case 'empty':
                // 비우는 소리 (하강하는 톤)
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(80, this.audioContext.currentTime + duration);
                oscillator.type = 'triangle';
                break;
            case 'success':
                // 성공 소리 (화음)
                oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1);
                oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2);
                oscillator.type = 'sine';
                break;
            case 'magic':
                // 마법 아이템 사용 소리
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.1);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + duration);
                oscillator.type = 'square';
                break;
        }
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    updateWizardSpeech(type, customText = null) {
        const wizardTextElement = document.getElementById('wizard-text');
        if (!wizardTextElement) return;

        let text;
        if (customText) {
            text = customText;
        } else {
            switch (type) {
                case 'success':
                    const successPhrases = this.wizardPhrases.success;
                    text = successPhrases[Math.floor(Math.random() * successPhrases.length)];
                    break;
                case 'magic_item':
                    const magicPhrases = this.wizardPhrases.magic_item;
                    text = magicPhrases[Math.floor(Math.random() * magicPhrases.length)];
                    break;
                default:
                    text = this.wizardPhrases[type] || this.wizardPhrases.welcome;
            }
        }

        // 타이핑 효과
        wizardTextElement.textContent = '';
        let i = 0;
        const typingEffect = setInterval(() => {
            if (i < text.length) {
                wizardTextElement.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(typingEffect);
            }
        }, 50);
    }

    init() {
        this.updateDisplay();
        this.updateModeButtons();
        this.updateWizardSpeech('welcome');
        this.showMessage("게임을 시작합니다! 목표 양을 만들어보세요.", "info");
        
        // 사용자 상호작용으로 오디오 컨텍스트 활성화
        document.addEventListener('click', () => {
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        }, { once: true });
    }

    fillCup(cupIndex) {
        const index = cupIndex - 1;
        const cupElement = document.getElementById(`cup${cupIndex}`);
        
        // 소리 효과
        this.playSound('fill', 0, 0.8);
        
        // 채우는 애니메이션
        cupElement.style.transform = 'scale(1.05)';
        cupElement.style.transition = 'transform 0.5s ease';
        
        // 단계적으로 물 채우기
        this.animateFilling(cupIndex, () => {
            this.cupAmounts[index] = this.cupCapacities[index];
            this.updateDisplay();
            cupElement.style.transform = '';
        });
        
        this.showMessage(`성배 ${String.fromCharCode(65 + index)}를 가득 채웠습니다.`, "info");
    }

    emptyCup(cupIndex) {
        const index = cupIndex - 1;
        const cupElement = document.getElementById(`cup${cupIndex}`);
        
        // 소리 효과
        this.playSound('empty', 0, 0.5);
        
        // 비우는 애니메이션
        cupElement.style.transform = 'rotate(180deg)';
        cupElement.style.transition = 'transform 0.6s ease';
        
        setTimeout(() => {
            this.cupAmounts[index] = 0;
            this.updateDisplay();
            cupElement.style.transform = '';
        }, 300);
        
        this.showMessage(`성배 ${String.fromCharCode(65 + index)}를 비웠습니다.`, "info");
    }

    pourWater(fromCup, toCup) {
        const fromIndex = fromCup - 1;
        const toIndex = toCup - 1;
        
        const fromAmount = this.cupAmounts[fromIndex];
        const toCapacity = this.cupCapacities[toIndex];
        const toCurrentAmount = this.cupAmounts[toIndex];
        
        const spaceInToCup = toCapacity - toCurrentAmount;
        const amountToPour = Math.min(fromAmount, spaceInToCup);
        
        if (amountToPour > 0) {
            // 소리 효과
            this.playSound('pour', 0, 0.4);
            
            // 붓는 애니메이션 효과
            this.animatePouring(fromCup, toCup, () => {
                this.cupAmounts[fromIndex] -= amountToPour;
                this.cupAmounts[toIndex] += amountToPour;
                this.updateDisplay();
            });
            
            this.showMessage(
                `성배 ${String.fromCharCode(65 + fromIndex)}에서 성배 ${String.fromCharCode(65 + toIndex)}로 ${amountToPour}만큼 옮겼습니다.`,
                "info"
            );
        } else {
            this.showMessage("물을 옮길 수 없습니다.", "error");
        }
    }

    pourToTarget(fromCup) {
        const fromIndex = fromCup - 1;
        const fromAmount = this.cupAmounts[fromIndex];
        
        if (fromAmount > 0) {
            // 특별한 소리 효과 (목표 그릇용)
            this.playSound('pour', 0, 0.6);
            setTimeout(() => this.playSound('magic', 0, 0.3), 300);
            
            // 목표 그릇으로 붓는 애니메이션 효과
            this.animatePouringToTarget(fromCup, () => {
                this.targetBowlAmount += fromAmount;
                this.cupAmounts[fromIndex] = 0;
                this.updateDisplay();
            });
            
            this.showMessage(
                `성배 ${String.fromCharCode(65 + fromIndex)}에서 목표 그릇으로 ${fromAmount}만큼 옮겼습니다.`,
                "info"
            );
        } else {
            this.showMessage("옮길 물이 없습니다.", "error");
        }
    }

    emptyTargetBowl() {
        this.targetBowlAmount = 0;
        this.updateDisplay();
        this.showMessage("목표 그릇을 비웠습니다.", "info");
    }

    checkAnswer() {
        const hasTargetInCups = this.cupAmounts.includes(this.currentTarget);
        const hasTargetInBowl = this.targetBowlAmount === this.currentTarget;
        
        if (hasTargetInCups || hasTargetInBowl) {
            this.score += 10;
            const location = hasTargetInBowl ? "목표 그릇" : "성배";
            
            // 성공 소리 효과
            this.playSound('success', 0, 1.0);
            
            // 마법사 축하 메시지
            this.updateWizardSpeech('success');
            
            this.showMessage(`정답입니다! ${this.currentTarget}을 ${location}에서 만들었습니다!`, "success");
            
            setTimeout(() => {
                this.nextLevel();
            }, 2000);
        } else {
            this.showMessage(`아직 ${this.currentTarget}이 없습니다. 다시 시도해보세요.`, "error");
        }
    }

    nextLevel() {
        if (this.level < this.maxLevel) {
            this.level++;
            this.currentTarget = this.level;
            this.resetCups();
            this.updateDisplay();
            this.updateWizardSpeech('level_up');
            this.showMessage(`${this.level}단계! 목표: ${this.currentTarget}`, "info");
        } else {
            this.updateWizardSpeech('final');
            this.showMessage("🎉 모든 단계를 완료했습니다! 축하합니다! 🎉", "success");
        }
    }

    resetLevel() {
        this.resetCups();
        this.updateDisplay();
        this.showMessage("단계를 초기화했습니다.", "info");
    }

    resetCups() {
        this.cupAmounts = [0, 0, 0];
        this.targetBowlAmount = 0;
    }

    useMagicItem(type, cupIndex) {
        if (type === 'decrease' && this.magicItems.decrease > 0) {
            const index = cupIndex - 1;
            if (this.cupAmounts[index] > 0) {
                this.cupAmounts[index] -= 1;
                this.magicItems.decrease -= 1;
                this.playSound('magic', 0, 0.4);
                this.updateDisplay();
                this.updateWizardSpeech('magic_item');
                this.showMessage(`마법 아이템으로 성배 ${String.fromCharCode(65 + index)}의 물을 1 줄였습니다!`, "info");
            } else {
                this.showMessage("빈 성배에는 사용할 수 없습니다.", "error");
            }
        } else if (type === 'increase' && this.magicItems.increase > 0) {
            const index = cupIndex - 1;
            if (this.cupAmounts[index] < this.cupCapacities[index]) {
                this.cupAmounts[index] += 1;
                this.magicItems.increase -= 1;
                this.playSound('magic', 0, 0.4);
                this.updateDisplay();
                this.updateWizardSpeech('magic_item');
                this.showMessage(`마법 아이템으로 성배 ${String.fromCharCode(65 + index)}의 물을 1 늘렸습니다!`, "info");
            } else {
                this.showMessage("가득 찬 성배에는 사용할 수 없습니다.", "error");
            }
        } else {
            this.showMessage("마법 아이템이 부족합니다.", "error");
        }
    }

    useMagicItemOnTarget(type) {
        if (type === 'decrease' && this.magicItems.decrease > 0 && this.targetBowlAmount > 0) {
            this.targetBowlAmount -= 1;
            this.magicItems.decrease -= 1;
            this.playSound('magic', 0, 0.4);
            this.updateDisplay();
            this.showMessage("마법 아이템으로 목표 그릇의 물을 1 줄였습니다!", "info");
        } else if (type === 'increase' && this.magicItems.increase > 0) {
            this.targetBowlAmount += 1;
            this.magicItems.increase += 1;
            this.playSound('magic', 0, 0.4);
            this.updateDisplay();
            this.showMessage("마법 아이템으로 목표 그릇의 물을 1 늘렸습니다!", "info");
        } else {
            this.showMessage("마법 아이템을 사용할 수 없습니다.", "error");
        }
    }

    pourFromTarget(toCup) {
        const toIndex = toCup - 1;
        const toCapacity = this.cupCapacities[toIndex];
        const toCurrentAmount = this.cupAmounts[toIndex];
        
        const spaceInToCup = toCapacity - toCurrentAmount;
        const amountToPour = Math.min(this.targetBowlAmount, spaceInToCup);
        
        if (amountToPour > 0) {
            // 특별한 소리 효과
            this.playSound('magic', 0, 0.4);
            setTimeout(() => this.playSound('pour', 0, 0.4), 200);
            
            // 목표 그릇에서 성배로 붓는 애니메이션
            this.animatePouringFromTarget(toCup, () => {
                this.targetBowlAmount -= amountToPour;
                this.cupAmounts[toIndex] += amountToPour;
                this.updateDisplay();
            });
            
            this.showMessage(
                `목표 그릇에서 성배 ${String.fromCharCode(65 + toIndex)}로 ${amountToPour}만큼 옮겼습니다.`,
                "info"
            );
        } else {
            this.showMessage("물을 옮길 수 없습니다.", "error");
        }
    }

    showHint() {
        const solution = this.solutions[this.currentTarget];
        if (solution) {
            this.displaySolution(solution);
            this.updateWizardSpeech('hint');
            this.showMessage("힌트를 확인해보세요!", "info");
        } else {
            this.showMessage("이 단계의 힌트가 준비되지 않았습니다.", "error");
        }
    }

    displaySolution(solution) {
        const solutionDisplay = document.getElementById('solution-display');
        const stepsContainer = document.getElementById('solution-steps');
        
        stepsContainer.innerHTML = '';
        
        solution.forEach((step, index) => {
            const li = document.createElement('li');
            let stepText = '';
            
            if (step.action === 'fill') {
                stepText = `성배 ${String.fromCharCode(65 + step.cup - 1)}를 가득 채우기`;
            } else if (step.action === 'empty') {
                stepText = `성배 ${String.fromCharCode(65 + step.cup - 1)}를 비우기`;
            } else if (step.action === 'pour') {
                stepText = `성배 ${String.fromCharCode(65 + step.from - 1)}에서 성배 ${String.fromCharCode(65 + step.to - 1)}로 옮기기`;
            } else if (step.action === 'pourToTarget') {
                stepText = `성배 ${String.fromCharCode(65 + step.from - 1)}에서 목표 그릇으로 옮기기`;
            }
            
            li.textContent = stepText;
            stepsContainer.appendChild(li);
        });
        
        solutionDisplay.style.display = 'block';
    }

    updateDisplay() {
        // 컵 용량 표시
        for (let i = 0; i < 3; i++) {
            document.getElementById(`cup${i + 1}-capacity`).textContent = this.cupCapacities[i];
            document.getElementById(`cup${i + 1}-amount`).textContent = this.cupAmounts[i];
            
            // 물의 높이 계산 (실제 비율에 따라)
            const waterPercentage = (this.cupAmounts[i] / this.cupCapacities[i]) * 100;
            const waterElement = document.getElementById(`cup${i + 1}-water`);
            waterElement.style.height = `${waterPercentage}%`;
            
            // 물이 있을 때 살짝 흔들리는 효과
            if (this.cupAmounts[i] > 0) {
                waterElement.style.animation = 'waterSurface 2s ease-in-out infinite';
            } else {
                waterElement.style.animation = 'none';
            }
        }
        
        // 목표 그릇 표시 - 실제 물의 양에 비례하여 높이 계산
        document.getElementById('target-amount-display').textContent = this.targetBowlAmount;
        const targetWaterElement = document.getElementById('target-water');
        
        if (this.targetBowlAmount > 0) {
            // 목표 그릇의 물 높이를 실제 양에 비례하여 계산 (최대 10으로 가정)
            const targetWaterPercentage = Math.min((this.targetBowlAmount / 10) * 85, 85);
            targetWaterElement.style.height = `${targetWaterPercentage}%`;
            targetWaterElement.style.animation = 'goldenGlow 3s ease-in-out infinite alternate';
        } else {
            targetWaterElement.style.height = '0%';
            targetWaterElement.style.animation = 'none';
        }
        
        // 게임 정보 업데이트
        document.getElementById('target-amount').textContent = this.currentTarget;
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        
        // 마법 아이템 개수 업데이트
        if (document.getElementById('decrease-items')) {
            document.getElementById('decrease-items').textContent = this.magicItems.decrease;
        }
        if (document.getElementById('increase-items')) {
            document.getElementById('increase-items').textContent = this.magicItems.increase;
        }
    }

    animatePouring(fromCup, toCup, callback) {
        const fromElement = document.getElementById(`cup${fromCup}`);
        const toElement = document.getElementById(`cup${toCup}`);
        
        // 기울이는 애니메이션
        fromElement.style.transform = 'rotate(15deg) translateY(-5px)';
        fromElement.style.transition = 'transform 0.3s ease';
        
        // 받는 컵 강조
        toElement.style.transform = 'scale(1.05)';
        toElement.style.transition = 'transform 0.3s ease';
        
        setTimeout(() => {
            // 실제 물 이동
            callback();
            
            // 원래 상태로 복구
            fromElement.style.transform = '';
            toElement.style.transform = '';
        }, 300);
    }

    animatePouringToTarget(fromCup, callback) {
        const fromElement = document.getElementById(`cup${fromCup}`);
        const targetElement = document.getElementById('target-bowl');
        
        // 기울이는 애니메이션
        fromElement.style.transform = 'rotate(20deg) translateY(-10px)';
        fromElement.style.transition = 'transform 0.4s ease';
        
        // 목표 그릇 강조 (황금 빛)
        targetElement.style.boxShadow = '0 0 40px rgba(255, 215, 0, 0.8)';
        targetElement.style.transform = 'scale(1.1)';
        targetElement.style.transition = 'all 0.4s ease';
        
        setTimeout(() => {
            // 실제 물 이동
            callback();
            
            // 원래 상태로 복구
            fromElement.style.transform = '';
            targetElement.style.transform = '';
            targetElement.style.boxShadow = '';
        }, 400);
    }

    animateFilling(cupIndex, callback) {
        const waterElement = document.getElementById(`cup${cupIndex}-water`);
        const originalHeight = waterElement.style.height;
        
        // 물이 점진적으로 차오르는 효과
        let currentHeight = 0;
        const targetHeight = 100;
        const increment = 5;
        const interval = 30;
        
        const fillInterval = setInterval(() => {
            currentHeight += increment;
            waterElement.style.height = `${currentHeight}%`;
            
            if (currentHeight >= targetHeight) {
                clearInterval(fillInterval);
                callback();
            }
        }, interval);
    }

    animatePouringFromTarget(toCup, callback) {
        const targetElement = document.getElementById('target-bowl');
        const toElement = document.getElementById(`cup${toCup}`);
        
        // 목표 그릇 기울이기
        targetElement.style.transform = 'rotate(-15deg) translateY(-8px)';
        targetElement.style.transition = 'transform 0.4s ease';
        
        // 받는 컵 강조
        toElement.style.transform = 'scale(1.1)';
        toElement.style.transition = 'transform 0.4s ease';
        toElement.style.boxShadow = '0 0 30px rgba(255, 215, 0, 0.8)';
        
        setTimeout(() => {
            // 실제 물 이동
            callback();
            
            // 원래 상태로 복구
            targetElement.style.transform = '';
            toElement.style.transform = '';
            toElement.style.boxShadow = '';
        }, 400);
    }

    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
        messageElement.className = `message ${type}`;
        
        // 메시지를 3초 후에 사라지게 함
        setTimeout(() => {
            if (messageElement.textContent === text) {
                messageElement.textContent = '';
                messageElement.className = 'message';
            }
        }, 3000);
    }
}

// 게임 인스턴스 생성
let game;

// 페이지 로드 시 게임 초기화
document.addEventListener('DOMContentLoaded', function() {
    game = new MagicCupGame();
});

// 전역 함수들 (HTML에서 호출됨)
function fillCup(cupIndex) {
    game.fillCup(cupIndex);
}

function emptyCup(cupIndex) {
    game.emptyCup(cupIndex);
}

function pourWater(fromCup, toCup) {
    game.pourWater(fromCup, toCup);
}

function checkAnswer() {
    game.checkAnswer();
}

function resetLevel() {
    game.resetLevel();
}

function showHint() {
    game.showHint();
}

function pourToTarget(cupIndex) {
    game.pourToTarget(cupIndex);
}

function emptyTargetBowl() {
    game.emptyTargetBowl();
}

function useMagicItem(type, cupIndex) {
    game.useMagicItem(type, cupIndex);
}

function useMagicItemOnTarget(type) {
    game.useMagicItemOnTarget(type);
}

function changeMode(mode) {
    game.changeMode(mode);
}

function pourFromTarget(cupIndex) {
    game.pourFromTarget(cupIndex);
}




