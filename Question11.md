# Question 11: Printable QR gear tags

## Library

**qrcode** (node-qrcode): https://www.npmjs.com/package/qrcode
Source and docs: https://github.com/soldair/node-qrcode

## What it does in the app

Every gear detail page (`/gear/:id`) now has a **Gear tag** card at the bottom with a QR code that links to that same page, the item's name and number, and a **Print tag** button. Staff can print the tag and tape it to the tent bag or ski sleeve. When a member brings something back, staff scan the tag with a phone and land on the item's page, where the "Mark returned" button is. No more searching the catalog by name.

## Why I picked it

The whiteboard problem is really a "which item is this?" problem. A tag on the gear itself fixes that. qrcode was a good fit because:

- It runs on the server, so there's no extra front-end script. The controller makes the image and the view just shows it.
- `QRCode.toDataURL()` returns the image as a `data:image/png;base64,...` string, so I can drop it straight into an `<img src>`. Nothing gets saved to disk.
- It has no native dependencies, so `npm install qrcode` just works on Windows, Mac, and Codespaces.

## Files that use it

- `controllers/Gear.js`: `show` builds the page's full URL from `req.protocol` and `req.get("host")`, then calls `QRCode.toDataURL(pageUrl, { width: 180, margin: 1 })` and passes the result to the view as `qrCode`.
- `views/Gear/show.ejs`: the "Gear tag" card shows `qrCode` in an `<img>` with a Print tag button (`window.print()`).
- `package.json`: `qrcode` is listed under dependencies.

## Documentation I read

- The README on npm: https://www.npmjs.com/package/qrcode (Installation and Usage sections)
- The "API" section of the GitHub README, especially **Server API → `toDataURL(text, [options], [cb(error, url)])`**, which explains that it returns a Promise when you leave off the callback, so I can `await` it like a repository call: https://github.com/soldair/node-qrcode#todataurltext-options-cberror-url-1
- The **QR Code options** section (`width`, `margin`) to make the tag a printable size without a big white border: https://github.com/soldair/node-qrcode#qr-code-options
