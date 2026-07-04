// =====================================
// DETAIL PRODUK
// MotoParts Garage
// =====================================

renderNavbar();

const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));

const product = PRODUCTS.find(p => p.id === id);

if (!product) {
    document.querySelector(".detail-wrapper").innerHTML = `
        <div style="text-align:center;padding:80px 20px;">
            <h2>Produk tidak ditemukan</h2>
            <br>
            <a href="katalog.html" class="btn btn-primary">
                Kembali ke Katalog
            </a>
        </div>
    `;
    throw new Error("Produk tidak ditemukan");
}

document.getElementById("detail-img").src = product.img;
document.getElementById("detail-img").alt = product.name;

document.getElementById("detail-brand").textContent = product.brand;

document.getElementById("detail-name").textContent = product.name;

document.getElementById("detail-price").textContent =
    formatRupiah(product.price);

document.getElementById("detail-stock").textContent =
    product.stok + " pcs";

document.getElementById("detail-stars").textContent =
    renderStars(product.rating);

document.getElementById("detail-review").textContent =
    `${product.rating} (${product.reviews} ulasan)`;

// =====================================
// DESKRIPSI PRODUK
// =====================================

const DESKRIPSI = {

1: "Oli AHM MPX2 10W-40 merupakan oli original Honda yang dirancang khusus untuk menjaga performa mesin tetap optimal. Memiliki teknologi pelumas modern sehingga mesin lebih halus, irit bahan bakar, dan tahan terhadap suhu tinggi.",

2: "Shell Advance Ultra merupakan oli full synthetic premium dengan teknologi PurePlus yang membantu menjaga kebersihan mesin serta meningkatkan akselerasi dan performa kendaraan.",

3: "Ban IRC Road Winner memiliki daya cengkeram tinggi di jalan kering maupun basah. Cocok digunakan untuk motor harian karena lebih nyaman, awet, dan stabil saat berkendara.",

4: "Aki GS Astra Maintenance Free memiliki kualitas original dengan umur pakai lebih panjang. Tidak memerlukan perawatan rutin sehingga lebih praktis digunakan.",

5: "Knalpot Racing FDR Pro Carbon memberikan suara sporty, meningkatkan aliran gas buang, serta memiliki desain carbon modern yang membuat motor terlihat lebih gagah.",

6: "Velg Racing TDR dibuat menggunakan Aluminium Alloy berkualitas tinggi sehingga ringan namun kuat. Sangat cocok untuk meningkatkan tampilan dan handling motor.",

7: "Filter Udara K&N High Performance mampu meningkatkan aliran udara hingga 15% dibanding filter standar sehingga performa mesin menjadi lebih responsif.",

8: "Kampas Rem Honda Original dibuat menggunakan material semi metallic yang memberikan daya pengereman lebih paksa, minim bunyi, dan lebih awet."
};

document.getElementById("detail-desc").textContent =
    DESKRIPSI[id];

// =====================================
// SPESIFIKASI
// =====================================

document.getElementById("spec-list").innerHTML =
product.specs.map(spec=>`

<div class="spec-item">

<div class="spec-label">

${spec.l}

</div>

<div class="spec-value">

${spec.v}

</div>

</div>

`).join("");

// =====================================
// QTY
// =====================================

let qty = 1;

function changeQty(n){

qty += n;

if(qty<1) qty=1;

if(qty>product.stok) qty=product.stok;

document.getElementById("qty").textContent=qty;

}

// =====================================
// BUTTON
// =====================================

document.getElementById("btn-cart").onclick=()=>{

addToCart(product.id,qty);

showToast(product.name+" berhasil ditambahkan!");

};