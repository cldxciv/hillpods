import firebase from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDveS-0KVQGqP4ch9xQeF5nUEbFkQVOaRY",
  authDomain: "taxi-664e3.firebaseapp.com",
  databaseURL: "https://taxi-664e3-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "taxi-664e3",
  storageBucket: "taxi-664e3.firebasestorage.app",
  messagingSenderId: "211622516471",
  appId: "1:211622516471:web:85034fce11b9da8d20a5f2",
  measurementId: "G-T80KB2616R"
};

if (!firebase.apps.length) {
 firebase.initializeApp(firebaseConfig);
}

export { auth, firebaseConfig };
