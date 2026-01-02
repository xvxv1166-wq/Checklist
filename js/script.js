class WishApp {
    constructor() {
        this.wishes = JSON.parse(localStorage.getItem('slow_wishes')) || [];
        this.currentFilter = 'active';

        this.initElements();
        this.addEventListeners();
        this.render();
    }

    initElements() {
        this.inputName = document.getElementById('wishName');
        this.inputType = document.getElementById('wishType');
        this.inputImportance = document.getElementById('wishImportance');
        this.inputNextStep = document.getElementById('nextStep');
        this.addBtn = document.getElementById('addBtn');
        this.listContainer = document.getElementById('wishList');
        this.statusTabs = document.getElementById('statusTabs');
        this.emptyState = document.getElementById('emptyState');

        // Modal & FAB
        this.addModal = document.getElementById('addModal');
        this.fabBtn = document.getElementById('fabBtn');
        this.closeModalBtn = document.getElementById('closeModalBtn');
    }

    addEventListeners() {
        this.addBtn.addEventListener('click', () => this.addWish());

        // Modal Events
        this.fabBtn.addEventListener('click', () => {
            this.addModal.style.display = 'flex';
            setTimeout(() => this.addModal.classList.add('show'), 10);
            this.inputName.focus();
        });

        const closeModal = () => {
            this.addModal.classList.remove('show');
            setTimeout(() => this.addModal.style.display = 'none', 300);
        };

        this.closeModalBtn.addEventListener('click', closeModal);
        this.addModal.addEventListener('click', (e) => {
            if (e.target === this.addModal) closeModal();
        });

        // Tab switching
        this.statusTabs.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.status;
                this.render();
            }
        });

        // Delegate events from list (Delete, Status Change, Step Update)
        this.listContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.wish-card');
            if (!card) return;
            const id = parseInt(card.dataset.id);

            // Delete
            if (e.target.closest('.btn-delete')) {
                if (confirm('確定要刪除這個願望嗎？')) {
                    this.deleteWish(id);
                }
            }

            // Complete Step
            if (e.target.closest('.step-check')) {
                this.completeStep(id);
            }
        });

        // Change Status Dropdown
        this.listContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('status-select')) {
                const card = e.target.closest('.wish-card');
                const id = parseInt(card.dataset.id);
                this.updateStatus(id, e.target.value);
            }
        });
    }

    addWish() {
        const name = this.inputName.value.trim();
        if (!name) return alert('請輸入願望名稱～'); // Gentle validation or just ignore

        const newWish = {
            id: Date.now(),
            text: name,
            type: this.inputType.value,
            importance: this.inputImportance.value,
            nextStep: this.inputNextStep.value.trim(),
            status: 'preparing', // default
            createdDate: new Date().toLocaleDateString('zh-TW')
        };

        this.wishes.unshift(newWish);
        this.save();
        this.resetForm();
        this.render();

        // Close Modal
        this.addModal.classList.remove('show');
        setTimeout(() => this.addModal.style.display = 'none', 300);

        // Optional: Scroll to top of list or just show it added
    }

    deleteWish(id) {
        this.wishes = this.wishes.filter(w => w.id !== id);
        this.save();
        this.render();
    }

    updateStatus(id, newStatus) {
        const wish = this.wishes.find(w => w.id === id);
        if (wish) {
            wish.status = newStatus;
            this.save();
            this.render();
        }
    }

    completeStep(id) {
        const wish = this.wishes.find(w => w.id === id);
        if (!wish) return;

        let newStep;
        if (!wish.nextStep) {
            // Case: No existing step, just setting one
            newStep = prompt('打算邁出的第一小步是什麼？', '');
        } else {
            // Case: Completing existing step
            newStep = prompt('太棒了！完成了這一步 🎉\n接下來要做什麼？(留空代表暫時休息)', '');
        }

        if (newStep !== null) {
            wish.nextStep = newStep.trim();
            this.save();
            this.render();
        }
    }

    save() {
        localStorage.setItem('slow_wishes', JSON.stringify(this.wishes));
    }

    resetForm() {
        this.inputName.value = '';
        this.inputNextStep.value = '';
        this.inputType.value = 'life';
        this.inputImportance.value = 'high';
    }

    getImportanceLabel(val) {
        const map = { 'low': '隨緣', 'medium': '不錯', 'high': '很想' };
        return map[val] || val;
    }

    getTypeLabel(val) {
        const map = { 'life': '生活', 'travel': '旅行', 'learn': '學習', 'material': '物質', 'heart': '心願' };
        return map[val] || val;
    }

    getStatusOptions(currentStatus) {
        const statuses = [
            { val: 'preparing', label: '🚶‍♂️ 準備中' },
            { val: 'acting', label: '🔥 正在行動' },
            { val: 'completed', label: '✅ 已完成' }
        ];

        return statuses.map(s =>
            `<option value="${s.val}" ${s.val === currentStatus ? 'selected' : ''}>${s.label}</option>`
        ).join('');
    }

    render() {
        this.listContainer.innerHTML = '';

        let filteredWishes = this.wishes;
        if (this.currentFilter === 'active') {
            filteredWishes = this.wishes.filter(w => w.status !== 'completed');
        } else if (this.currentFilter !== 'all') {
            filteredWishes = this.wishes.filter(w => w.status === this.currentFilter);
        }

        if (filteredWishes.length === 0) {
            this.emptyState.style.display = 'block';
        } else {
            this.emptyState.style.display = 'none';
            filteredWishes.forEach(wish => {
                const card = document.createElement('div');
                card.className = `wish-card type-${wish.type}`;
                card.dataset.id = wish.id;

                // If completed, maybe style differently or show completed UI
                const isCompleted = wish.status === 'completed';

                card.innerHTML = `
                    <div class="wish-header">
                        <div class="wish-title">${wish.text}</div>
                        <div class="wish-meta">
                            <span class="badge">${this.getTypeLabel(wish.type)}</span>
                            <span class="badge" style="background:transparent; border:1px solid #eee">重要：${this.getImportanceLabel(wish.importance)}</span>
                        </div>
                    </div>
                    
                    ${wish.nextStep ? `
                    <div class="next-step-box">
                        <div class="step-label">✨ 下一步的小行動</div>
                        <div class="step-content">
                            <div class="step-check" title="完成這一步">✔</div>
                            <div class="step-text">${wish.nextStep}</div>
                        </div>
                    </div>
                    ` : `
                    <div class="next-step-box" style="opacity:0.6; border: 1px dashed #ccc; background: transparent;">
                         <div class="step-content" style="cursor: pointer;" title="設定下一步">
                            <div class="step-check" style="border-color: #aaa; color: #aaa;">➕</div>
                            <div class="step-text" style="color: #888;">還沒有設定下一步，點擊新增</div>
                        </div>
                    </div>
                    `}

                    <div class="card-controls">
                        <select class="status-select">
                            ${this.getStatusOptions(wish.status)}
                        </select>
                        <button class="icon-btn btn-delete" title="刪除">🗑️</button>
                    </div>
                `;
                this.listContainer.appendChild(card);
            });
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new WishApp();
});
