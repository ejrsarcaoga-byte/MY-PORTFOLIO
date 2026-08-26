/* =====================================================
   UPLOAD SYSTEM
===================================================== */

function setupUpload(inputId, galleryId, storageKey) {

    const input = document.getElementById(inputId);
    const gallery = document.getElementById(galleryId);

    let images =
        JSON.parse(localStorage.getItem(storageKey)) || [];


    /* =====================================================
       DISPLAY IMAGES
    ===================================================== */

    function displayImages() {

        gallery.innerHTML = "";


        /* NO IMAGE */

        if (images.length === 0) {

            gallery.innerHTML = `
                <div class="empty">
                    No pictures uploaded yet.
                </div>
            `;

            return;
        }


        /* DISPLAY EACH IMAGE */

        images.forEach((image, index) => {

            /* CARD */

            const card =
                document.createElement("div");

            card.className = "card";


            /* IMAGE */

            const imageElement =
                document.createElement("img");

            imageElement.src = image.data;

            imageElement.alt = image.name;


            /* OPEN IMAGE */

            imageElement.addEventListener(
                "click",
                function () {

                    openImage(image.data);

                }
            );


            /* FILE NAME */

            const name =
                document.createElement("div");

            name.className = "card-name";

            name.textContent = image.name;


            /* DELETE BUTTON */

            const button =
                document.createElement("button");

            button.className = "delete-btn";

            button.textContent = "Delete";


            button.addEventListener(
                "click",
                function () {

                    deleteImage(
                        storageKey,
                        index
                    );

                }
            );


            /* ADD TO CARD */

            card.appendChild(imageElement);

            card.appendChild(name);

            card.appendChild(button);


            /* ADD CARD TO GALLERY */

            gallery.appendChild(card);

        });

    }


    /* =====================================================
       UPLOAD
    ===================================================== */

    input.addEventListener(
        "change",
        function () {

            const files =
                Array.from(this.files);


            files.forEach(file => {

                /* CHECK IF IMAGE */

                if (
                    !file.type.startsWith("image/")
                ) {

                    alert(
                        "Please select an image file."
                    );

                    return;
                }


                /* FILE READER */

                const reader =
                    new FileReader();


                reader.onload =
                    function(event) {

                        images.push({

                            name: file.name,

                            data: event.target.result

                        });


                        /* SAVE */

                        localStorage.setItem(
                            storageKey,
                            JSON.stringify(images)
                        );


                        /* DISPLAY */

                        displayImages();

                    };


                reader.readAsDataURL(file);

            });


            /* RESET INPUT */

            input.value = "";

        }
    );


    /* INITIAL DISPLAY */

    displayImages();

}


/* =====================================================
   DELETE IMAGE
===================================================== */

function deleteImage(storageKey, index) {

    let images =
        JSON.parse(
            localStorage.getItem(storageKey)
        ) || [];


    const confirmDelete =
        confirm(
            "Are you sure you want to delete this picture?"
        );


    if (!confirmDelete) {
        return;
    }


    images.splice(index, 1);


    localStorage.setItem(
        storageKey,
        JSON.stringify(images)
    );


    location.reload();
}


/* =====================================================
   OPEN IMAGE
===================================================== */

function openImage(imageSource) {

    const newWindow =
        window.open();


    if (!newWindow) {

        alert(
            "Please allow pop-ups to view the image."
        );

        return;
    }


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
                src="${imageSource}"
                alt="Uploaded Image"
            >

        </body>

        </html>

    `);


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