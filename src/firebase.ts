import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'kervinjose022@gmail.com';
const ADMIN_PASS_DIGEST = '6739b3c73679bdbd02c4e9008daf4210a0c501f2bfb5dd867d5ede6cc9ccca70';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isFirebaseAdmin(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function isVerifiedFirebaseAdmin(
  user?: { email?: string | null; emailVerified?: boolean } | null
): boolean {
  return Boolean(user && isFirebaseAdmin(user.email) && user.emailVerified);
}

export function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con este correo. Inicia sesión en su lugar.';
    case 'auth/invalid-email':
      return 'Ingresa un correo electrónico válido.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos. Si eres nuevo, regístrate en "Crear Cuenta".';
    case 'auth/operation-not-allowed':
      return `Este método de acceso no está habilitado en Firebase (${firebaseConfig.projectId}). Actívalo en Firebase Console → Authentication → Sign-in method.`;
    case 'auth/unauthorized-domain':
      return `El dominio "${host}" no está autorizado en Firebase (${firebaseConfig.projectId}). Agrégalo en Authentication → Settings → Dominios autorizados.`;
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana de Google. Permite ventanas emergentes (pop-ups) e intenta de nuevo.';
    case 'auth/cancelled-popup-request':
      return 'Se canceló la ventana anterior. Intenta nuevamente.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera unos segundos e intenta de nuevo.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de Google antes de completar el inicio de sesión.';
    case 'auth/network-request-failed':
      return 'Error de red al conectar con Firebase. Revisa tu internet e intenta de nuevo.';
    default:
      if (err instanceof Error && err.message) {
        return code ? `${err.message} (${code})` : err.message;
      }
      return code
        ? `No se pudo completar la autenticación (${code}).`
        : 'No se pudo completar la autenticación. Intenta nuevamente.';
  }
}

export async function verifyAdminPasscode(email: string, password: string): Promise<boolean> {
  if (!isFirebaseAdmin(email)) return false;
  const encoder = new TextEncoder();
  const data = encoder.encode(`zt_adm_2026:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hashHex === ADMIN_PASS_DIGEST;
}

export async function signUpWithEmailPassword(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
  }
  return cred;
}

export async function signInWithEmailPassword(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
}

export async function signInWithGoogleAccount() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutFirebaseAccount() {
  return signOut(auth);
}

export function getFirebaseConfig() {
  return firebaseConfig;
}

export function updateFirebaseApiKey(newKey: string) {
  if (!newKey) return;
  localStorage.setItem('tapp_firebase_api_key_override', newKey.trim());
  window.location.reload();
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default app;
