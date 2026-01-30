const sharp = require('sharp');
const path = require('path');

class ImageProcessor {
    /**
     * Crop and resize image to specific dimensions
     * @param {Buffer} imageBuffer - Original image buffer
     * @param {Object} options - Processing options
     * @returns {Promise<Buffer>} - Processed image buffer
     */
    static async processImage(imageBuffer, options = {}) {
        const {
            width = 450,
            height = 350,
            fit = 'cover',
            quality = 80,
            format = 'jpeg'
        } = options;
        
        try {
            const processedImage = await sharp(imageBuffer)
                .resize(width, height, {
                    fit,
                    position: 'center'
                })
                .toFormat(format, { quality });
            
            return await processedImage.toBuffer();
        } catch (error) {
            throw new Error(`Image processing failed: ${error.message}`);
        }
    }
    
    /**
     * Create multiple sizes for responsive images
     * @param {Buffer} imageBuffer - Original image buffer
     * @returns {Promise<Object>} - Object containing different sized images
     */
    static async createResponsiveImages(imageBuffer) {
        const sizes = [
            { width: 1200, suffix: 'large' },
            { width: 800, suffix: 'medium' },
            { width: 400, suffix: 'small' },
            { width: 150, suffix: 'thumbnail' }
        ];
        
        const results = {};
        
        for (const size of sizes) {
            try {
                const processed = await sharp(imageBuffer)
                    .resize(size.width, null, {
                        fit: 'inside',
                        withoutEnlargement: true
                    })
                    .jpeg({ quality: 80 })
                    .toBuffer();
                
                results[size.suffix] = processed;
            } catch (error) {
                console.error(`Failed to create ${size.suffix} image:`, error);
            }
        }
        
        return results;
    }
    
    /**
     * Extract image metadata
     * @param {Buffer} imageBuffer - Image buffer
     * @returns {Promise<Object>} - Image metadata
     */
    static async getImageMetadata(imageBuffer) {
        try {
            const metadata = await sharp(imageBuffer).metadata();
            return {
                format: metadata.format,
                width: metadata.width,
                height: metadata.height,
                size: imageBuffer.length,
                hasAlpha: metadata.hasAlpha,
                space: metadata.space
            };
        } catch (error) {
            throw new Error(`Failed to get image metadata: ${error.message}`);
        }
    }
}

module.exports = ImageProcessor;