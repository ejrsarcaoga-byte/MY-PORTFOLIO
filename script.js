/* =====================================================
   UPLOAD SYSTEM
   (now supports pictures AND other files, e.g. PDF/Word)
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
   OPEN FILE
   (images and PDFs preview inline; other file types
   are opened as a download since browsers can't render
   Word/Excel/PowerPoint files directly)
===================================================== */

function openFile(dataSource, fileName, fileType) {

    const isPreviewable =
        fileType &&
        (fileType.startsWith("image/") || fileType === "application/pdf");


    if (!isPreviewable) {

        /* DOWNLOAD NON-PREVIEWABLE FILES */

        const link =
            document.createElement("a");

        link.href = dataSource;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        return;
    }


    const newWindow =
        window.open();


    if (!newWindow) {

        alert(
            "Please allow pop-ups to view the file."
        );

        return;
    }


    if (fileType === "application/pdf") {

        newWindow.document.write(`

            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>View File</title>
                <style>
                    body { margin: 0; }
                    iframe { width: 100vw; height: 100vh; border: none; }
                </style>
            </head>
            <body>
                <iframe src="${dataSource}"></iframe>
            </body>
            </html>

        `);

    } else {

        newWindow.document.write(`

            <!DOCTYPE html>

            <html lang="en">

            <head>

                <meta charset="UTF-8">

                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1.0"
                >

                <title>View Image</title>


                <style>

                    body {

                        margin: 0;

                        background: #222222;

                        display: flex;

                        justify-content: center;

                        align-items: center;

                        min-height: 100vh;

                    }


                    img {

                        max-width: 95%;

                        max-height: 95vh;

                        object-fit: contain;

                    }

                </style>

            </head>


            <body>

                <img
                    src="${dataSource}"
                    alt="Uploaded Image"
                >

            </body>

            </html>

        `);

    }


    newWindow.document.close();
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