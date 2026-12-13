// A config web do Firebase é pública por natureza (vai no bundle do navegador).
// A proteção dos dados fica nas regras do Firestore (firestore.rules) e nas
// restrições da chave no Google Cloud Console.
export const environment = {
  production: true,

  firebase:{
    apiKey: "AIzaSyD0kH_doEUvUjkexFATYpd1K-X0yxVVCPY",
    authDomain: "appnovo-8e919.firebaseapp.com",
    projectId: "appnovo-8e919",
    storageBucket: "appnovo-8e919.appspot.com",
    messagingSenderId: "506425091276",
    appId: "1:506425091276:web:1014a088ec987d9938ce69",
    measurementId: "G-J33XR3HLEP"
  }
};
