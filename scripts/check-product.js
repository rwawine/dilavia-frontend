const axios = require('axios');

const STRAPI_URL = 'https://admin.dilavia.by';
// Public API, so trying without token first. If it fails, I'll add headers.
// The user said "Она публичная", so no token should be needed for GET.

async function check() {
    try {
        const response = await axios.get(`${STRAPI_URL}/api/products?populate=*&pagination[limit]=1`);

        console.log('Response status:', response.status);
        if (response.data.data.length > 0) {
            const product = response.data.data[0];
            console.log('Product found:', product.name);
            console.log('Keys:', Object.keys(product));
            console.log('Full Object:', JSON.stringify(product, null, 2));
        } else {
            console.log('No products found.');
        }
    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

check();
