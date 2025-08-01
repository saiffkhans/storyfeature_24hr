class StoryApp {
    constructor() {
        this.stories = [];
        this.currentStoryIndex = 0;
        this.storyTimer = null;
        this.progressTimer = null;
        this.isViewerOpen = false;
        
        this.init();
        this.setupEventListeners();
        this.loadStories();
        this.startExpiryTimer();
    }
    
    init() {
        this.elements = {
            addStoryBtn: document.getElementById('addStoryBtn'),
            fileInput: document.getElementById('fileInput'),
            storiesList: document.getElementById('storiesList'),
            storyViewer: document.getElementById('storyViewer'),
            storyImage: document.getElementById('storyImage'),
            storyTime: document.getElementById('storyTime'),
            closeViewer: document.getElementById('closeViewer'),
            progressContainer: document.getElementById('progressContainer'),
            navPrev: document.getElementById('navPrev'),
            navNext: document.getElementById('navNext')
        };
    }
    
    setupEventListeners() {
        // Add story button
        this.elements.addStoryBtn.addEventListener('click', () => {
            this.elements.fileInput.click();
        });
        
        // File input change
        this.elements.fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        
        // Story viewer controls
        this.elements.closeViewer.addEventListener('click', this.closeStoryViewer.bind(this));
        this.elements.navPrev.addEventListener('click', this.showPreviousStory.bind(this));
        this.elements.navNext.addEventListener('click', this.showNextStory.bind(this));
        
        // Keyboard navigation
        document.addEventListener('keydown', this.handleKeyPress.bind(this));
        
        // Touch navigation
        new TouchHandler(this.elements.storyViewer, {
            onSwipe: (direction) => {
                if (direction === 'left') {
                    this.showNextStory();
                } else if (direction === 'right') {
                    this.showPreviousStory();
                }
            }
        });
        
        // Click outside to close
        this.elements.storyViewer.addEventListener('click', (e) => {
            if (e.target === this.elements.storyViewer) {
                this.closeStoryViewer();
            }
        });
    }
    
    async handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        try {
            // Validate file
            ImageUtils.validateImageFile(file);
            
            // Show loading state
            this.showLoadingState();
            
            // Resize and compress image
            const resizedImage = await ImageUtils.resizeImage(file);
            
            // Save to storage
            const story = StorageUtils.saveStory(resizedImage);
            
            // Add to current stories array
            this.stories.push(story);
            
            // Update UI
            this.renderStories();
            
            // Clear file input
            event.target.value = '';
            
            // Show success message
            this.showNotification('Story added successfully!', 'success');
            
        } catch (error) {
            console.error('Error adding story:', error);
            this.showNotification(error.message, 'error');
        }
    }
    
    showLoadingState() {
        const addBtn = this.elements.addStoryBtn;
        const originalContent = addBtn.innerHTML;
        
        addBtn.innerHTML = `
            <div class="story-avatar add-avatar">
                <div style="width: 20px; height: 20px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            </div>
            <span class="story-label">Adding...</span>
        `;
        
        // Add spin animation
        const style = document.createElement('style');
        style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
        document.head.appendChild(style);
        
        setTimeout(() => {
            addBtn.innerHTML = originalContent;
            document.head.removeChild(style);
        }, 1000);
    }
    
    loadStories() {
        this.stories = StorageUtils.getStories();
        this.renderStories();
    }
    
    renderStories() {
        // Clear existing stories (except add button)
        const existingStories = this.elements.storiesList.querySelectorAll('.story-item:not(.add-story)');
        existingStories.forEach(story => story.remove());
        
        // Add each story
        this.stories.forEach((story, index) => {
            const storyElement = this.createStoryElement(story, index);
            this.elements.storiesList.appendChild(storyElement);
        });
    }
    
    createStoryElement(story, index) {
        const storyDiv = document.createElement('div');
        storyDiv.className = 'story-item';
        storyDiv.innerHTML = `
            <div class="story-avatar has-story new-story">
                <img src="${story.image}" alt="Story ${index + 1}">
            </div>
            <span class="story-label">${TimeUtils.formatRelativeTime(story.timestamp)}</span>
        `;
        
        storyDiv.addEventListener('click', () => {
            this.openStoryViewer(index);
        });
        
        // Remove new-story animation after 3 seconds
        setTimeout(() => {
            storyDiv.querySelector('.story-avatar').classList.remove('new-story');
        }, 3000);
        
        return storyDiv;
    }
    
    openStoryViewer(storyIndex) {
        this.currentStoryIndex = storyIndex;
        this.isViewerOpen = true;
        
        this.elements.storyViewer.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        this.showCurrentStory();
        this.createProgressBars();
        this.startStoryTimer();
    }
    
    closeStoryViewer() {
        this.isViewerOpen = false;
        this.elements.storyViewer.classList.remove('active');
        document.body.style.overflow = '';
        
        this.clearTimers();
    }
    
    showCurrentStory() {
        if (this.currentStoryIndex >= this.stories.length) {
            this.closeStoryViewer();
            return;
        }
        
        const story = this.stories[this.currentStoryIndex];
        this.elements.storyImage.src = story.image;
        this.elements.storyTime.textContent = TimeUtils.formatRelativeTime(story.timestamp);
        
        this.updateProgressBars();
    }
    
    createProgressBars() {
        this.elements.progressContainer.innerHTML = '';
        
        this.stories.forEach((_, index) => {
            const progressBar = document.createElement('div');
            progressBar.className = 'progress-bar';
            progressBar.innerHTML = '<div class="progress-fill"></div>';
            this.elements.progressContainer.appendChild(progressBar);
        });
    }
    
    updateProgressBars() {
        const progressBars = this.elements.progressContainer.querySelectorAll('.progress-bar');
        
        progressBars.forEach((bar, index) => {
            const fill = bar.querySelector('.progress-fill');
            if (index < this.currentStoryIndex) {
                fill.style.width = '100%';
            } else if (index === this.currentStoryIndex) {
                fill.style.width = '0%';
            } else {
                fill.style.width = '0%';
            }
        });
    }
    
    startStoryTimer() {
        this.clearTimers();
        
        const duration = 5000; // 5 seconds per story
        const progressFill = this.elements.progressContainer
            .children[this.currentStoryIndex]?.querySelector('.progress-fill');
        
        if (progressFill) {
            progressFill.style.transition = `width ${duration}ms linear`;
            progressFill.style.width = '100%';
        }
        
        this.storyTimer = setTimeout(() => {
            this.showNextStory();
        }, duration);
    }
    
    showNextStory() {
        if (this.currentStoryIndex < this.stories.length - 1) {
            this.currentStoryIndex++;
            this.showCurrentStory();
            this.startStoryTimer();
        } else {
            this.closeStoryViewer();
        }
    }
    
    showPreviousStory() {
        if (this.currentStoryIndex > 0) {
            this.currentStoryIndex--;
            this.showCurrentStory();
            this.startStoryTimer();
        }
    }
    
    clearTimers() {
        if (this.storyTimer) {
            clearTimeout(this.storyTimer);
            this.storyTimer = null;
        }
        
        if (this.progressTimer) {
            clearTimeout(this.progressTimer);
            this.progressTimer = null;
        }
    }
    
    handleKeyPress(event) {
        if (!this.isViewerOpen) return;
        
        switch (event.key) {
            case 'Escape':
                this.closeStoryViewer();
                break;
            case 'ArrowRight':
            case ' ':
                event.preventDefault();
                this.showNextStory();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.showPreviousStory();
                break;
        }
    }
    
    startExpiryTimer() {
        // Check for expired stories every minute
        setInterval(() => {
            const beforeCount = this.stories.length;
            this.stories = StorageUtils.cleanupExpiredStories();
            
            if (this.stories.length !== beforeCount) {
                this.renderStories();
                
                // If viewer is open and current story was deleted
                if (this.isViewerOpen && this.currentStoryIndex >= this.stories.length) {
                    this.closeStoryViewer();
                }
            }
        }, 60000); // Check every minute
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            ${type === 'success' ? 'background: #10B981;' : 'background: #EF4444;'}
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
        
        // Add animation styles
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new StoryApp();
});

// Service worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}