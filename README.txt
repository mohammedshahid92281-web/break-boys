BREAK BOYS BROTHERHOOD - WEBSITE
================================

HOW TO OPEN
Double-click index.html. It opens in your browser (Chrome is best).
Keep all folders together. Do not move files out of their folders.

FOLDERS
index.html        - the main storefront page
admin.html        - self-contained admin-only login & product editor page
css/style.css     - storefront colours, fonts, sizes, layout
js/products.js    - product catalog, WhatsApp order helper, shared art
js/script.js      - storefront interactions, cart, WhatsApp ordering
assets/images/    - logo, quote banner, frame photos, Crestline logo
assets/videos/    - the 7 die-cast frame videos

ADMIN LOGIN (EDIT PRODUCTS)
1. Open admin.html (or click "Admin Login" in the website footer).
2. Default login:
   Username: Shree Govinda R
   Password: Govu@12345
3. Once signed in, you can:
   - Add, edit, hide/show, or delete products
   - Change prices, MRP, sizes (S-XXL), categories, or upload product photos
   - Click "Change Login" to update your admin username & password
   - Click "Export products.js" to download an updated js/products.js file
     (replace js/products.js in your website folder before uploading online
     so all visitors see your changes permanently).

WHATSAPP ORDERING
Every "Order on WhatsApp" button (on product cards, video reel, and in the cart)
opens WhatsApp (+91 79757 80160) directly with a pre-filled order message.

CHANGE WHATSAPP NUMBER FOR ORDERS
In js/products.js find:  const WA = "917975780160";
Also update the numbers in index.html.

PUT IT ONLINE (free options)
- Netlify: go to app.netlify.com/drop and drag this whole folder in.
- GitHub Pages or Vercel also work.
Any normal web hosting works too: upload all files keeping the same folders.
