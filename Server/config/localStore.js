const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "..", "data", "finbuddy.json");

const readStore = () => {
  try {
    const store = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    return { users: [], expenses: [], goals: [], payees: [], ...store };
  } catch (error) {
    if (error.code === "ENOENT") return { users: [], expenses: [], goals: [], payees: [] };
    throw error;
  }
};

const writeStore = (store) => {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  // Write to a temp file and rename so a crash mid-write cannot corrupt the store.
  const tempFile = `${dataFile}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(store, null, 2));
  fs.renameSync(tempFile, dataFile);
};

const createId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

module.exports = {
  findUserByEmail(email) {
    return readStore().users.find((user) => user.email === email) || null;
  },

  createUser({ name, email, password }) {
    const store = readStore();
    const user = { id: createId(), name, email, password };
    store.users.push(user);
    writeStore(store);
    return user;
  },

  createExpense(expense) {
    const store = readStore();
    const record = {
      _id: createId(),
      ...expense,
      source: expense.source || "manual",
      date: expense.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    store.expenses.push(record);
    writeStore(store);
    return record;
  },

  importExpenses(expenses) {
    const store = readStore();
    const knownKeys = new Set(
      store.expenses.filter((item) => item.importKey).map((item) => item.importKey)
    );
    const added = [];
    let skippedCount = 0;

    for (const { legacyKey, ...expense } of expenses) {
      if (knownKeys.has(expense.importKey) || (legacyKey && knownKeys.has(legacyKey))) {
        skippedCount += 1;
        continue;
      }
      const record = {
        _id: createId(),
        ...expense,
        createdAt: new Date().toISOString(),
      };
      knownKeys.add(expense.importKey);
      store.expenses.push(record);
      added.push(record);
    }

    if (added.length) writeStore(store);
    return { expenses: added, importedCount: added.length, skippedCount };
  },

  hasImportKey(userId, importKey) {
    return readStore().expenses.some(
      (expense) => expense.user === userId && expense.importKey === importKey
    );
  },

  findExpenses(userId) {
    return readStore()
      .expenses.filter((expense) => expense.user === userId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  findExpense(id, userId) {
    return readStore().expenses.find(
      (expense) => expense._id === id && expense.user === userId
    ) || null;
  },

  updateExpense(id, userId, updates) {
    const store = readStore();
    const index = store.expenses.findIndex(
      (expense) => expense._id === id && expense.user === userId
    );

    if (index === -1) return null;

    const definedUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );
    store.expenses[index] = { ...store.expenses[index], ...definedUpdates };
    writeStore(store);
    return store.expenses[index];
  },

  deleteExpense(id, userId) {
    const store = readStore();
    const index = store.expenses.findIndex(
      (expense) => expense._id === id && expense.user === userId
    );

    if (index === -1) return null;

    const [deleted] = store.expenses.splice(index, 1);
    writeStore(store);
    return deleted;
  },

  createGoal(goal) {
    const store = readStore();
    const record = {
      _id: createId(),
      ...goal,
      savedAmount: 0,
      createdAt: new Date().toISOString(),
    };
    store.goals.push(record);
    writeStore(store);
    return record;
  },

  findGoals(userId) {
    return readStore()
      .goals.filter((goal) => goal.user === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  addGoalContribution(id, userId, amount) {
    const store = readStore();
    const goal = store.goals.find(
      (item) => item._id === id && item.user === userId
    );
    if (!goal) return null;
    goal.savedAmount = Math.round((Number(goal.savedAmount || 0) + amount) * 100) / 100;
    writeStore(store);
    return goal;
  },

  deleteGoal(id, userId) {
    const store = readStore();
    const index = store.goals.findIndex(
      (goal) => goal._id === id && goal.user === userId
    );
    if (index === -1) return null;
    const [deleted] = store.goals.splice(index, 1);
    writeStore(store);
    return deleted;
  },

  findPayees(userId) {
    return readStore()
      .payees.filter((payee) => payee.user === userId)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  findPayeeByUpi(userId, upiId) {
    return readStore().payees.find(
      (payee) => payee.user === userId && payee.upiId === upiId
    ) || null;
  },

  createPayee(payee) {
    const store = readStore();
    const record = { _id: createId(), ...payee, createdAt: new Date().toISOString() };
    store.payees.push(record);
    writeStore(store);
    return record;
  },

  deletePayee(id, userId) {
    const store = readStore();
    const index = store.payees.findIndex(
      (payee) => payee._id === id && payee.user === userId
    );
    if (index === -1) return null;
    const [deleted] = store.payees.splice(index, 1);
    writeStore(store);
    return deleted;
  },
};
