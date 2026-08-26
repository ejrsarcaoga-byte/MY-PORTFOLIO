/* =====================================================
   UPLOAD SYSTEM
   (supports pictures AND other files, e.g. PDF/Word/Excel)
===================================================== */

function setupUpload(inputId, galleryId, storageKey) {

    const input = document.getElementById(inputId);
    const gallery = document.getElementById(galleryId);

    let files_ =
        JSON.parse(localStorage.getItem(storageKey)) || [];


    /* =====================================================
       SAVE (separated so we can catch storage errors
       without blocking the file from being shown)
    ===================================================== */

    function saveFiles() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(files_)
            );

            return true;

        } catch (error) {

            console.error("Storage error:", error);

            alert(
                "Your file is shown below, but the browser's " +
                "storage is full, so this one could not be saved " +
                "permanently. It will disappear if you reload the page. " +
                "Try deleting some old items first."
            );

            return false;
        }
    }


    /* =====================================================
       FILE ICON HELPER
       (picks a simple label to show for non-image files)
    ===================================================== */

    function getFileIcon(fileName) {

        const extension =
            fileName.split(".").pop().toLowerCase();

        const icons = {
            pdf: "📄",
            doc: "📝",
            docx: "📝",
            ppt: "📊",
            pptx: "📊",
            xls: "📈",
            xlsx: "📈",
            txt: "📃"
        };

        return icons[extension] || "📁";
    }


    /* =====================================================
       DISPLAY FILES
    ===================================================== */

    function displayImages() {

        gallery.innerHTML = "";


        /* NO FILE */

        if (files_.length === 0) {

            gallery.innerHTML = `
                <div class="empty">
                    No pictures or files uploaded yet.
                </div>
            `;

            return;
        }


        /* DISPLAY EACH FILE */

        files_.forEach((file, index) => {

            /* CARD */

            const card =
                document.createElement("div");

            card.className = "card";


            const isImage =
                file.type && file.type.startsWith("image/");


            if (isImage) {

                /* IMAGE PREVIEW */

                const imageElement =
                    document.createElement("img");

                imageElement.src = file.data;

                imageElement.alt = file.name;

                imageElement.addEventListener(
                    "click",
                    function () {

                        openFile(file.data, file.name, file.type);

                    }
                );

                card.appendChild(imageElement);

            } else {

                /* NON-IMAGE FILE PREVIEW */

                const fileBox =
                    document.createElement("div");

                fileBox.className = "file-box";

                fileBox.textContent = getFileIcon(file.name);

                fileBox.addEventListener(
                    "click",
                    function () {

                        openFile(file.data, file.name, file.type);

                    }
                );

                card.appendChild(fileBox);

            }


            /* FILE NAME */

            const name =
                document.createElement("div");

            name.className = "card-name";

            name.textContent = file.name;


            /* DELETE BUTTON */

            const button =
                document.createElement("button");

            button.className = "delete-btn";

            button.textContent = "Delete";


            button.addEventListener(
                "click",
                function () {

                    const confirmDelete =
                        confirm("Are you sure you want to delete this item?");

                    if (!confirmDelete) {
                        return;
                    }

                    /* Remove from the in-memory array and re-render
                       instead of reloading the whole page */

                    files_.splice(index, 1);

                    saveFiles();

                    displayImages();

                }
            );


            /* ADD TO CARD */

            card.appendChild(name);

            card.appendChild(button);


            /* ADD CARD TO GALLERY */

            gallery.appendChild(card);

        });

    }


    /* =====================================================
       COMPRESS IMAGE
       (shrinks + re-encodes as JPEG so photos from a phone
       camera, which can be several MB each, don't blow past
       localStorage's ~5-10MB limit and fail to save)
    ===================================================== */

    function compressImage(file, maxWidth, quality) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = function (event) {

                const img = new Image();

                img.onload = function () {

                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = Math.round(height * (maxWidth / width));
                        width = maxWidth;
                    }

                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, width, height);

                    resolve(canvas.toDataURL("image/jpeg", quality));
                };

                img.onerror = function () {
                    reject(new Error("Could not load image for compression."));
                };

                img.src = event.target.result;
            };

            reader.onerror = function () {
                reject(new Error("Could not read file."));
            };

            reader.readAsDataURL(file);
        });
    }


    /* =====================================================
       READ NON-IMAGE FILE
       (no compression possible for PDFs/Word/etc.,
       just read it as-is)
    ===================================================== */

    function readFileAsDataURL(file) {

        return new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = function (event) {
                resolve(event.target.result);
            };

            reader.onerror = function () {
                reject(new Error("Could not read file."));
            };

            reader.readAsDataURL(file);
        });
    }


    /* =====================================================
       UPLOAD
    ===================================================== */

    input.addEventListener(
        "change",
        function () {

            const selectedFiles =
                Array.from(this.files);


            selectedFiles.forEach(file => {

                const isImage =
                    file.type.startsWith("image/");

                /* IMAGES GET COMPRESSED, OTHER FILES ARE READ AS-IS */

                const processFile =
                    isImage
                        ? compressImage(file, 1280, 0.7)
                        : readFileAsDataURL(file);


                processFile
                    .then(function (data) {

                        files_.push({
                            name: file.name,
                            type: file.type,
                            data: data
                        });

                        /* DISPLAY FIRST so the item always
                           shows up, even if saving fails below */

                        displayImages();

                        /* THEN try to save it for next time */

                        saveFiles();

                    })
                    .catch(function (error) {

                        console.error(error);

                        alert(
                            "Could not process \"" + file.name + "\". Please try again."
                        );

                    });

            });


            /* RESET INPUT */

            input.value = "";

        }
    );


    /* INITIAL DISPLAY */

    displayImages();

}


/* =====================================================
   DYNAMIC LIBRARY LOADER
   (only fetched from the CDN the moment a file that
   actually needs it gets opened, e.g. a .docx or .xlsx)
===================================================== */

function loadScript(src) {

    return new Promise((resolve, reject) => {

        const script = document.createElement("script");

        script.src = src;

        script.onload = () => resolve();

        script.onerror = () => reject(new Error("Could not load " + src));

        document.head.appendChild(script);

    });
}

function ensureMammoth() {

    if (window.mammoth) {
        return Promise.resolve();
    }

    return loadScript(
        "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"
    );
}

function ensureXLSX() {

    if (window.XLSX) {
        return Promise.resolve();
    }

    return loadScript(
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
    );
}


/* =====================================================
   DOWNLOAD FILE
   (used as a fallback for file types that cannot be
   previewed in the browser)
===================================================== */

function downloadFile(dataSource, fileName) {

    const link =
        document.createElement("a");

    link.href = dataSource;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


/* =====================================================
   FILE VIEWER MODAL
   (in-page preview na palaging bubukas — hindi ito
   naaapektuhan ng pop-up blocker ng browser kagaya ng
   dating window.open() na paraan. May "Exit" button sa
   itaas, pwede ring i-click ang madilim na bahagi sa
   labas ng box, o pindutin ang Escape key, para isara.)
===================================================== */

const fileModal = document.getElementById("fileModal");
const modalBody = document.getElementById("modalBody");
const modalFileName = document.getElementById("modalFileName");
const modalExitBtn = document.getElementById("modalExitBtn");


function openModal(fileName) {

    modalFileName.textContent = fileName;

    fileModal.classList.add("active");

    document.body.style.overflow = "hidden";

}

function closeModal() {

    fileModal.classList.remove("active");

    document.body.style.overflow = "";

    /* clear content so video/audio-like previews stop
       and memory isn't held onto after closing */

    modalBody.innerHTML = "";

}


/* EXIT BUTTON */

modalExitBtn.addEventListener("click", closeModal);


/* CLICK OUTSIDE THE BOX CLOSES IT */

fileModal.addEventListener(
    "click",
    function (event) {

        if (event.target === fileModal) {
            closeModal();
        }

    }
);


/* ESCAPE KEY CLOSES IT */

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape" && fileModal.classList.contains("active")) {
            closeModal();
        }

    }
);


/* =====================================================
   SHOW A SIMPLE "COULD NOT PREVIEW" FALLBACK
   INSIDE THE MODAL ITSELF (instead of alert + download,
   so the Exit button is always available)
===================================================== */

function showFallback(message, dataSource, fileName) {

    modalBody.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "modal-fallback";

    const text = document.createElement("p");
    text.textContent = message;

    const button = document.createElement("button");
    button.textContent = "Download instead";

    button.addEventListener(
        "click",
        function () {
            downloadFile(dataSource, fileName);
        }
    );

    wrap.appendChild(text);
    wrap.appendChild(button);

    modalBody.appendChild(wrap);

}


/* =====================================================
   OPEN FILE
   (images, PDFs, Word docs, Excel files, and text files
   preview inline inside the modal; other types get a
   fallback with a download button, still inside the
   modal so Exit always works)
===================================================== */

async function openFile(dataSource, fileName, fileType) {

    const extension =
        fileName.split(".").pop().toLowerCase();

    const isImage =
        fileType && fileType.startsWith("image/");

    const isPDF =
        fileType === "application/pdf";

    const isDocx =
        extension === "docx";

    const isExcel =
        extension === "xlsx" || extension === "xls";

    const isTxt =
        extension === "txt" || fileType === "text/plain";


    /* OPEN THE MODAL RIGHT AWAY WITH A LOADING STATE,
       THEN FILL IT IN ONCE THE PREVIEW IS READY */

    openModal(fileName);

    modalBody.innerHTML =
        `<div class="modal-fallback">Loading preview…</div>`;


    /* IMAGE */

    if (isImage) {

        modalBody.innerHTML = "";

        const imageElement = document.createElement("img");
        imageElement.src = dataSource;
        imageElement.alt = fileName;

        modalBody.appendChild(imageElement);

        return;
    }


    /* PDF */

    if (isPDF) {

        modalBody.innerHTML = "";

        const iframe = document.createElement("iframe");
        iframe.src = dataSource;

        modalBody.appendChild(iframe);

        return;
    }


    /* WORD (.docx) */

    if (isDocx) {

        try {

            await ensureMammoth();

            const response = await fetch(dataSource);
            const arrayBuffer = await response.arrayBuffer();

            const result = await mammoth.convertToHtml({ arrayBuffer });

            modalBody.innerHTML =
                `<div class="modal-doc">${result.value}</div>`;

        } catch (error) {

            console.error(error);

            showFallback(
                "Could not preview \"" + fileName + "\" in the browser.",
                dataSource,
                fileName
            );

        }

        return;
    }


    /* EXCEL (.xlsx / .xls) */

    if (isExcel) {

        try {

            await ensureXLSX();

            const response = await fetch(dataSource);
            const arrayBuffer = await response.arrayBuffer();

            const workbook = XLSX.read(arrayBuffer, { type: "array" });

            let tabsHtml = "";
            let sheetsHtml = "";

            workbook.SheetNames.forEach(function (sheetName, i) {

                const sheetHtml =
                    XLSX.utils.sheet_to_html(workbook.Sheets[sheetName]);

                tabsHtml += `
                    <button
                        type="button"
                        data-sheet-index="${i}"
                    >${sheetName}</button>
                `;

                sheetsHtml += `
                    <div class="modal-sheet-wrap" data-sheet-panel="${i}" style="display:${i === 0 ? "block" : "none"};">
                        ${sheetHtml}
                    </div>
                `;

            });

            modalBody.innerHTML = `
                <div style="width:100%;height:100%;overflow:auto;background:#ffffff;">
                    <div class="modal-sheet-tabs">${tabsHtml}</div>
                    ${sheetsHtml}
                </div>
            `;

            /* WIRE UP TAB SWITCHING (no inline JS, so it works
               regardless of how the page's script is loaded) */

            modalBody
                .querySelectorAll("[data-sheet-index]")
                .forEach(function (button) {

                    button.addEventListener("click", function () {

                        const targetIndex = button.getAttribute("data-sheet-index");

                        modalBody
                            .querySelectorAll("[data-sheet-panel]")
                            .forEach(function (panel) {

                                panel.style.display =
                                    panel.getAttribute("data-sheet-panel") === targetIndex
                                        ? "block"
                                        : "none";

                            });

                    });

                });

        } catch (error) {

            console.error(error);

            showFallback(
                "Could not preview \"" + fileName + "\" in the browser.",
                dataSource,
                fileName
            );

        }

        return;
    }


    /* PLAIN TEXT (.txt) */

    if (isTxt) {

        try {

            const response = await fetch(dataSource);
            const text = await response.text();

            const escaped = text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");

            modalBody.innerHTML =
                `<pre class="modal-text">${escaped}</pre>`;

        } catch (error) {

            console.error(error);

            showFallback(
                "Could not preview \"" + fileName + "\" in the browser.",
                dataSource,
                fileName
            );

        }

        return;
    }


    /* EVERYTHING ELSE (old .doc/.ppt, .pptx, unknown types)
       — no reliable in-browser preview, so offer a download
       button instead, still inside the modal */

    showFallback(
        "Preview isn't available yet for \"" + fileName + "\".",
        dataSource,
        fileName
    );

}


/* =====================================================
   QUIZ
===================================================== */

setupUpload(
    "quizUpload",
    "quizGallery",
    "quizImages"
);


/* =====================================================
   LABORATORY
===================================================== */

setupUpload(
    "labUpload",
    "labGallery",
    "labImages"
);


/* =====================================================
   EXAM
===================================================== */

setupUpload(
    "examUpload",
    "examGallery",
    "examImages"
);