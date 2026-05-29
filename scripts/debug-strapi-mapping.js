// const fetch = require('node-fetch'); // Assuming node-fetch is available or using node 18+

const STRAPI_BASE_URL = "https://admin.dilavia.by/api";

async function debugMapping() {
    try {
        console.log("1. Fetching Categories...");
        const categoriesUrl = `${STRAPI_BASE_URL}/material-categories?pagination[pageSize]=1000`;
        const categoriesRes = await fetch(categoriesUrl, { cache: 'no-store' });
        const categoriesJson = await categoriesRes.json();
        console.log(`Fetched ${categoriesJson.data.length} categories.`);

        console.log("2. Fetching Collections (mimicking strapiClient)...");
        const params = new URLSearchParams();
        params.set("populate[variants][populate]", "image");
        params.set("populate[technicalSpecifications]", "*");
        params.set("populate[materialCategory]", "*");
        params.set("pagination[pageSize]", "1000");

        const collectionsUrl = `${STRAPI_BASE_URL}/fabric-collections?${params.toString()}`;
        console.log(`URL: ${collectionsUrl}`);

        const collectionsRes = await fetch(collectionsUrl, { cache: 'no-store' });
        const collectionsJson = await collectionsRes.json();

        console.log(`Fetched ${collectionsJson.data.length} collections.`);
        console.log(`Meta total: ${collectionsJson.meta?.pagination?.total}`);

        if (collectionsJson.data.length < collectionsJson.meta?.pagination?.total) {
            console.warn("WARNING: Not all collections were fetched! Pagination limit might be enforced by server.");
        }

        console.log("3. Checking mapping for 'Microvelour' and 'Faux_leather'...");

        const targetCats = ['Microvelour', 'Faux_leather', 'Artificial_leather', 'Искусственная кожа', 'Микровелюр'];

        categoriesJson.data.forEach(cat => {
            if (targetCats.includes(cat.name) || targetCats.includes(cat.nameLoc)) {
                console.log(`\nCategory: ${cat.name} (ID: ${cat.id}, DocID: ${cat.documentId})`);

                // Mimic mapping logic
                const mapped = collectionsData.filter(col => {
                    const matCat = col.materialCategory;
                    if (!matCat) return false;

                    // console.log(`  - Checking col ${col.name}: matCat.name='${matCat.name}', matCat.docId='${matCat.documentId}'`);

                    return matCat.name === cat.name || matCat.documentId === cat.documentId;
                });

                console.log(`  Mapped Collections: ${mapped.length}`);

                if (mapped.length === 0) {
                    console.log("  DEBUGGING FAILURE:");
                    // Find any collection that SHOULD match
                    const potential = collectionsJson.data.find(c => c.materialCategory?.name === cat.name);
                    if (potential) {
                        console.log(`  Found potential match in data: ${potential.name}`);
                        console.log(`  matCat struct:`, JSON.stringify(potential.materialCategory, null, 2));
                        console.log(`  cat struct:`, JSON.stringify({ name: cat.name, documentId: cat.documentId }, null, 2));
                    } else {
                        console.log("  No collections found in validation set with matching category name.");
                    }
                }
            }
        });

    } catch (e) {
        console.error(e);
    }
}

debugMapping();
