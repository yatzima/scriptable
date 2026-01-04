// Dumb Phone Widget

function loadThemeConfig() {
  return {
    bgColor: "51515B",
    textColor: "FFFFFF",
    fontName: "Menlo",
    fontWeight: "bold",
    fontItalic: false,
    minFontSize: 10,
    maxFontSize: 45,
  };
}

const themeConfig = loadThemeConfig();

function getFont(size, config = themeConfig) {
  const fontName = config.fontName || "system";
  const weight = config.fontWeight || "regular";
  const isItalic = config.fontItalic || false;

  let font;
  if (fontName.toLowerCase() === "system") {
    if (isItalic) {
      font = Font.italicSystemFont(size);
    } else {
      font = Font[weight + "SystemFont"](size);
    }
  } else {
    font = new Font(fontName, size);
    // Note: Custom fonts can't use italic flag in Scriptable
  }
  return font;
}

// Create config
function loadConfig() {
  const exampleConfig = {
    items: [
      { name: "Messages", column: "left", scheme: "messages://" },
      { name: "Calendar", column: "left", scheme: "calshow://" },
      {
        name: "Safari",
        column: "left",
        scheme: "x-web-search://",
      },
      { name: "Notes", column: "left", scheme: "mobilenotes://" },
      { name: "Google Maps", column: "left", scheme: "maps://" },
    ],
    sortMethod: "manual",
  };
  return exampleConfig;
}

// Load current configuration
let config = loadConfig();

// Set default values for widget configuration
let showLeft = true;
let showCenter = true;
let showRight = true;
let sortMethod = config.sortMethod || "manual";

// Filter items based on showLeft, showCenter, showRight
const filteredItems = config.items.filter(
  (item) =>
    (showLeft && item.column === "left") ||
    (showCenter && item.column === "center") ||
    (showRight && item.column === "right"),
);

// Add an item to a row
function addItemToRow(rowStack, item) {
  let itemStack = rowStack.addStack();

  const fontSize = themeConfig.maxFontSize;
  const padding = calculatePadding(fontSize);

  let textStack = itemStack.addStack();
  textStack.setPadding(
    padding.top,
    padding.left,
    padding.bottom,
    padding.right,
  );

  let itemText = textStack.addText(item.name);
  itemText.font = getFont(fontSize);
  itemText.textColor = new Color("#" + themeConfig.textColor);
  itemText.centerAlignText();
  itemText.minimumScaleFactor = 0.5;
  itemText.lineLimit = 1;

  itemStack.url = item.scheme;
}

function calculatePadding(fontSize) {
  const maxFontSize = themeConfig.maxFontSize;
  const basePadding = 0; // Adjust this value as needed
  const extraPadding = Math.max(0, (maxFontSize - fontSize) / 2);

  return {
    top: basePadding + extraPadding,
    bottom: basePadding + extraPadding,
    left: basePadding,
    right: basePadding,
  };
}

function createWidget() {
  let widget = new ListWidget();
  widget.backgroundColor = new Color("#" + themeConfig.bgColor);

  // Create a single vertical stack for all items
  let mainStack = widget.addStack();
  mainStack.layoutVertically();

  // Group items by column
  let leftItems = filteredItems.filter((item) => item.column === "left");
  let centerItems = filteredItems.filter((item) => item.column === "center");
  let rightItems = filteredItems.filter((item) => item.column === "right");

  // Determine the maximum number of rows
  let maxRows = Math.max(
    leftItems.length,
    centerItems.length,
    rightItems.length,
  );

  // Create rows
  for (let i = 0; i < maxRows; i++) {
    let rowStack = mainStack.addStack();
    rowStack.layoutHorizontally();
    rowStack.centerAlignContent();

    // Left item
    if (i < leftItems.length) {
      addItemToRow(rowStack, leftItems[i]);
    } else {
      rowStack.addSpacer();
    }

    rowStack.addSpacer();

    // Center item
    if (i < centerItems.length) {
      addItemToRow(rowStack, centerItems[i]);
    } else {
      rowStack.addSpacer();
    }

    rowStack.addSpacer();

    // Right item
    if (i < rightItems.length) {
      addItemToRow(rowStack, rightItems[i]);
    } else {
      rowStack.addSpacer();
    }

    // Add vertical spacing between rows
    if (i < maxRows - 1) {
      mainStack.addSpacer(10); // Adjust this value to change vertical spacing
    }
  }

  widget.setPadding(0, 8, 0, 8);
  return widget;
}

// Create and present the widget
let widget = createWidget();
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  widget.presentLarge();
}
