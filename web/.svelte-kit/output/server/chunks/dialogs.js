import { r as readable } from "./index.js";
let update;
const dialogs = readable(
  [],
  (_, _update) => {
    update = _update;
  }
);
function createDialog(newData) {
  update((popups) => {
    popups.push(newData);
    return popups;
  });
}
export {
  createDialog as c,
  dialogs as d
};
//# sourceMappingURL=dialogs.js.map
