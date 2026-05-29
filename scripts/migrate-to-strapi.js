const fs = require('fs');
const path = require('path');
const axios = require('axios'); // You might need to install axios: npm install axios
const FormData = require('form-data'); // You might need to install form-data: npm install form-data

// CONFIGURATION
const STRAPI_URL = 'https://admin.dilavia.by'; // Updated to your production URL
const API_TOKEN = 'c55a61d033005e441b9bedecc6c1bc4fd9b6f227516c3afc3e3face6c933dfe401f76ec0e6d02d01fa0dc46af7b4000b90b2e8cba3d294319d549de44a37c5dadb61d7b0c6cd54a99f0902f1b497d958b306c78cf44338b477db70ef12e7e2f6ead775ae19456613c6e724ea6be8f6e3ba045d65856e68ddb6a28f4ff96c0604'; // Settings -> API Tokens -> Create (Token type: Full Access)
const DATA_FILE = path.join(__dirname, '../src/data/data.json');
const IMAGES_DIR = path.join(__dirname, '../public');

// Read data
const rawData = fs.readFileSync(DATA_FILE, 'utf8');
const data = JSON.parse(rawData);
// Flatten all products from all categories
const products = data.flatMap(categoryGroup => categoryGroup.products || []);

// Helper delay function to avoid rate limiting
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to convert text to Strapi Blocks format
function convertTextToBlocks(text) {
    if (!text) return [];

    // Split by double newline to separate paragraphs
    const paragraphs = text.split(/\n\n+/);

    return paragraphs.map(paragraphText => {
        // Simple paragraph block
        return {
            type: 'paragraph',
            children: [
                {
                    type: 'text',
                    text: paragraphText.trim()
                }
            ]
        };
    });
}

async function uploadImage(imagePath) {
    try {
        const absolutePath = path.join(IMAGES_DIR, imagePath);
        if (!fs.existsSync(absolutePath)) {
            console.warn(`Image not found: ${absolutePath}`);
            return null;
        }

        const form = new FormData();
        form.append('files', fs.createReadStream(absolutePath));

        const response = await axios.post(`${STRAPI_URL}/api/upload`, form, {
            headers: {
                ...form.getHeaders(),
                Authorization: `Bearer ${API_TOKEN}`,
            },
        });

        return response.data[0].id; // Returns the ID of the uploaded image
    } catch (error) {
        console.error(`Failed to upload image ${imagePath}:`, error.message);
        return null;
    }
}

async function createCategory(category) {
    // Check if exists first (simple check by name or code)
    // Ideally, implemented with find call. For simplicity, we assume we create or find.
    // This is a simplified logic. In strict mode, check existence.
    // ... implementation for categories would go here
    // For this script, we'll focus on creating the product and assume categories link by logic or are created inside regular flow if Strapi allows.
    // Strapi relation handling can be complex.
    // A simpler approach for "Product" is to just map fields first.
}

async function migrate() {
    console.log(`Starting migration of ${products.length} products...`);

    for (const product of products) {
        console.log(`Processing: ${product.name}`);

        // 0. Check if exists
        let existingId = null;
        try {
            const existing = await axios.get(`${STRAPI_URL}/api/products?filters[slug][$eq]=${product.slug}&publicationState=preview`, {
                headers: { Authorization: `Bearer ${API_TOKEN}` }
            });

            if (existing.data.data.length > 0) {
                existingId = existing.data.data[0].documentId; // Strapi 5 uses documentId for updates
                console.log(`Found existing product: ${product.name} (Document ID: ${existingId}). Updating...`);
            }
        } catch (error) {
            console.warn(`Could not check existence for ${product.name}, will attempt to create...`);
        }

        // 1. Upload Images
        const uploadedImageIds = [];
        if (product.images && product.images.length > 0) {
            for (const imgPath of product.images) {
                const id = await uploadImage(imgPath);
                if (id) uploadedImageIds.push(id);
            }
        }

        // 2. Map Payload (MATCHING YOUR STRAPI STRUCTURE)
        const payload = {
            data: {
                name: product.name,
                slug: product.slug,
                description: convertTextToBlocks(product.description), // Convert to Blocks
                availability: product.availability,
                manufacturing: product.manufacturing,
                popularity: Math.round(product.popularity || 0), // Strapi requires Integer
                style: product.style,
                color: product.color,
                country: product.country,
                commercialOffer: product.commercialOffer,
                warranty: product.warranty,
                images: uploadedImageIds,

                // COMPONENT: Price (Repeatable Component based on error)
                price: [{
                    current: product.price.current,
                    old: product.price.old,
                    discount: product.price.discount
                }],

                // COMPONENT: Category (Single Component)
                category: {
                    code: product.category.code,
                    name: product.category.name
                },

                // COMPONENT: Subcategory (Single Component)
                subcategory: {
                    code: product.subcategory.code,
                    name: product.subcategory.name
                },

                // COMPONENT: Seo (Repeatable)
                Seo: [
                    {
                        metaTitle: product.seo.title,
                        metaDescription: product.seo.metaDescription,
                        keywords: product.seo.keywords // JSON field
                    }
                ],

                // COMPONENT: Material (Repeatable)
                material: product.materials ? product.materials.map(m => ({
                    name: m.name,
                    type: m.type,
                    color: m.color
                })) : [],

                // COMPONENT: Dimension (Repeatable)
                dimension: product.dimensions ? product.dimensions.map(d => ({
                    width: d.width,
                    length: d.length,
                    height: d.height,
                    depth: d.depth,
                    price: d.price,
                    additionalOptions: d.additionalOptions // JSON field
                })) : [],

                // COMPONENT: SleepingPlace (Repeatable)
                sleepingPlace: product.sleepingPlace ? [{
                    width: product.sleepingPlace.width,
                    length: product.sleepingPlace.length
                }] : [],

                // COMPONENT: Features (Repeatable)
                features: product.features ? [{
                    features: product.features // JSON field inside
                }] : [],

                // COMPONENT: InstallmentPlans (Repeatable)
                installmentPlans: product.installmentPlans ? product.installmentPlans.map(plan => ({
                    bank: plan.bank,
                    credits: plan.credit ? [{
                        durationMonths: plan.credit.durationMonths,
                        interest: plan.credit.interest
                    }] : [],
                    installments: plan.installment ? [{
                        durationMonths: plan.installment.durationMonths,
                        interest: plan.installment.interest,
                        additionalFees: plan.installment.additionalFees
                    }] : []
                })) : []
            }
        };

        try {
            if (existingId) {
                // UPDATE existing product
                await axios.put(`${STRAPI_URL}/api/products/${existingId}`, payload, {
                    headers: {
                        Authorization: `Bearer ${API_TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                });
                console.log(`Updated: ${product.name}`);
            } else {
                // CREATE new product
                await axios.post(`${STRAPI_URL}/api/products`, payload, {
                    headers: {
                        Authorization: `Bearer ${API_TOKEN}`,
                        'Content-Type': 'application/json',
                    },
                });
                console.log(`Created: ${product.name}`);
            }

        } catch (error) {
            console.error(`Failed to save ${product.name}:`);
            if (error.response?.data?.error) {
                console.error(JSON.stringify(error.response.data.error, null, 2));
            } else {
                console.error(error.message);
            }
        }
    }

    console.log('Migration complete!');
}

migrate();
