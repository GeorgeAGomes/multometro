import FirebaseAuth
import FirebaseCore
import Foundation

enum BackendError: LocalizedError {
    case notConfigured
    case signedOut
    case incompleteResponse
    case invalidGroup
    case photoStorageNotConfigured
    case invalidPhoto

    var errorDescription: String? {
        switch self {
        case .notConfigured: return "O Firebase ainda não foi configurado neste app."
        case .signedOut: return "Entre na sua conta para continuar."
        case .incompleteResponse: return "O Firebase retornou uma resposta incompleta."
        case .invalidGroup: return "Código de grupo inválido."
        case .photoStorageNotConfigured: return "O envio de fotos ainda não foi configurado. Você pode pular essa etapa."
        case .invalidPhoto: return "Não foi possível preparar a foto."
        }
    }
}

enum AuthManager {
    static var auth: Auth? {
        guard FirebaseApp.app() != nil else { return nil }
        return Auth.auth()
    }

    static var currentUser: MultometroUser? {
        return auth?.currentUser.map { MultometroUser(firebaseUser: $0) }
    }

    static func getCurrentUserId() -> String? {
        return auth?.currentUser?.uid
    }

    static func login(email: String, password: String, completion: @escaping (Response<MultometroUser>) -> Void) {
        guard let auth = auth else { return completion(.failure(BackendError.notConfigured)) }
        auth.signIn(withEmail: email, password: password) { result, error in
            if let error = error { return completion(.failure(error)) }
            guard let result = result else { return completion(.failure(BackendError.incompleteResponse)) }
            completion(.success(MultometroUser(firebaseUser: result.user)))
        }
    }

    static func createUser(with email: String, password: String, completion: @escaping (Response<Bool>) -> Void) {
        guard let auth = auth else { return completion(.failure(BackendError.notConfigured)) }
        auth.createUser(withEmail: email, password: password) { result, error in
            if let error = error { return completion(.failure(error)) }
            guard result != nil else { return completion(.failure(BackendError.incompleteResponse)) }
            // The registration screen returns to login after creating an account.
            logout(completion: completion)
        }
    }

    static func logout(completion: @escaping (Response<Bool>) -> Void) {
        guard let auth = auth else { return completion(.failure(BackendError.notConfigured)) }
        do {
            try auth.signOut()
            completion(.success(true))
        } catch {
            completion(.failure(error))
        }
    }
}
