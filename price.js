import * as cheerio from "cheerio";
import fs from "fs";

let file = "price.json";

async function getPrice(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! Status ${response}`);
    }

    const html = await response.text();

    const $ = cheerio.load(html);

    const price = $(".price_color").text();
    const currentPrice = Number(price.replace(/[^0-9.-]+/g, ""));
    const name = $("h1").text();

    const productInfo = {
      name: name,
      price: currentPrice,
      date: new Date().toISOString(),
    };

    let data = [];
    if (fs.existsSync(file)) {
      const result = fs.readFileSync(file, "utf8");
      data = JSON.parse(result);
    }

    data.push(productInfo);

    const strData = JSON.stringify(data);
    fs.writeFileSync(file, strData);

    if (data.length > 1) {
      const latest = data[data.length - 1];
      const previous = data[data.length - 2];

      if (latest.price < previous.price) {
        console.log("🚨 Price of the item is droped by now");
      } else {
        console.log("❌ Price of the item is not droped yet.");
      }
    }
  } catch (error) {
    console.error("something went wrong: ", error);
  }
}

getPrice(
  "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html",
);
