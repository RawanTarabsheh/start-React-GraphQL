// backend/server.js
const express = require('express');
const cors = require('cors');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
app.use(cors());
app.use(express.json());

// بيانات بسيطة في الذاكرة (محاكاة قاعدة بيانات)
let users = [
  { id: '1', name: 'Rawan', email: 'rawan@example.com' },
  { id: '2', name: 'Ahmad', email: 'ahmad@example.com' },
];

// REST endpoints (محاكاة API موجود)
app.get('/api/users', (req, res) => res.json(users));
app.get('/api/users/:id', (req, res) => {
  const u = users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ message: 'Not found' });
  res.json(u);
});
app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  const id = String(users.length + 1);
  const newUser = { id, name, email };
  users.push(newUser);
  res.status(201).json(newUser);
});

// GraphQL schema + resolvers (نفس البيانات تُعرض عبر /graphql)
const schema = buildSchema(`
  type User { id: ID!, name: String!, email: String! }
  type Query {
    users: [User]
    user(id: ID!): User
  }
  type Mutation {
    addUser(name: String!, email: String!): User
  }
`);

const root = {
  users: () => users,
  user: ({ id }) => users.find(u => u.id === id),
  addUser: ({ name, email }) => {
    const id = String(users.length + 1);
    const newUser = { id, name, email };
    users.push(newUser);
    return newUser;
  }
};

app.use('/graphql', graphqlHTTP({
  schema,
  rootValue: root,
  graphiql: true, // واجهة تفاعلية لتجريب الاستعلامات
}));

const port = 4000;
app.listen(port, () => {
  console.log(`Backend running. REST: http://localhost:${port}/api/users  |  GraphQL: http://localhost:${port}/graphql`);
});
