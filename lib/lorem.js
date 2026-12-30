// Placeholder text. Delete this file once the real wording is in.
const LOREM = `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat`;
export const lorem = (length) => `${LOREM.slice(0, length).replace(/[\s,.]*\S*$/, '')}.`;
