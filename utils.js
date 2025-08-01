// Utility functions for image processing and storage

class ImageUtils {
    static async resizeImage(file, maxWidth = 1080, maxHeight = 1920, quality = 0.8) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                // Calculate new dimensions while maintaining aspect ratio
                let { width, height } = img;
                
                if (width > maxWidth || height > maxHeight) {
                    const widthRatio = maxWidth / width;
                    const heightRatio = maxHeight / height;
                    const ratio = Math.min(widthRatio, heightRatio);
                    
                    width *= ratio;
                    height *= ratio;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Draw and compress
                ctx.drawImage(img, 0, 0, width, height);
                const base64 = canvas.toDataURL('image/jpeg', quality);
                resolve(base64);
            };
            
            img.src = URL.createObjectURL(file);
        });
    }
    
    static validateImageFile(file) {
        // Check file type
        if (!file.type.startsWith('image/')) {
            throw new Error('Please select a valid image file');
        }
        
        // Check file size (max 10MB)
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            throw new Error('Image file is too large. Please select a file under 10MB');
        }
        
        return true;
    }
}

class StorageUtils {
    static STORAGE_KEY = 'instagram_stories';
    static EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    
    static saveStory(imageData) {
        const stories = this.getStories();
        const story = {
            id: Date.now().toString(),
            image: imageData,
            timestamp: Date.now(),
            expiresAt: Date.now() + this.EXPIRY_TIME
        };
        
        stories.push(story);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stories));
        return story;
    }
    
    static getStories() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (!stored) return [];
            
            const stories = JSON.parse(stored);
            // Filter out expired stories
            const now = Date.now();
            const validStories = stories.filter(story => story.expiresAt > now);
            
            // Update storage if any stories were removed
            if (validStories.length !== stories.length) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(validStories));
            }
            
            return validStories;
        } catch (error) {
            console.error('Error reading stories from storage:', error);
            return [];
        }
    }
    
    static deleteStory(storyId) {
        const stories = this.getStories();
        const filteredStories = stories.filter(story => story.id !== storyId);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredStories));
    }
    
    static cleanupExpiredStories() {
        const stories = this.getStories(); // This already filters expired stories
        return stories;
    }
    
    static getStorageSize() {
        const stories = this.getStories();
        const sizeInBytes = JSON.stringify(stories).length;
        return {
            bytes: sizeInBytes,
            mb: (sizeInBytes / (1024 * 1024)).toFixed(2)
        };
    }
}

class TimeUtils {
    static formatRelativeTime(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        
        if (minutes < 1) return 'now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        
        const date = new Date(timestamp);
        return date.toLocaleDateString();
    }
    
    static getTimeUntilExpiry(expiresAt) {
        const now = Date.now();
        const remaining = expiresAt - now;
        
        if (remaining <= 0) return 'Expired';
        
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        
        if (hours > 0) return `${hours}h ${minutes}m left`;
        return `${minutes}m left`;
    }
}

class TouchHandler {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            threshold: 50,
            restraint: 100,
            allowedTime: 300,
            ...options
        };
        
        this.startX = 0;
        this.startY = 0;
        this.startTime = 0;
        
        this.init();
    }
    
    init() {
        this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });
    }
    
    handleTouchStart(e) {
        const touch = e.touches[0];
        this.startX = touch.clientX;
        this.startY = touch.clientY;
        this.startTime = Date.now();
    }
    
    handleTouchEnd(e) {
        const touch = e.changedTouches[0];
        const distX = touch.clientX - this.startX;
        const distY = touch.clientY - this.startY;
        const elapsedTime = Date.now() - this.startTime;
        
        if (elapsedTime <= this.options.allowedTime) {
            if (Math.abs(distX) >= this.options.threshold && Math.abs(distY) <= this.options.restraint) {
                const direction = distX < 0 ? 'left' : 'right';
                this.options.onSwipe?.(direction, distX);
            }
        }
    }
}