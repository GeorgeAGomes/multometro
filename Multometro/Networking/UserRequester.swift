import FirebaseAuth
import FirebaseCore
import FirebaseStorage
import UIKit

enum UserRequester {
    static func uploadUser(name: String, completion: @escaping (Response<MultometroUser>) -> Void) {
        guard let user = AuthManager.auth?.currentUser else {
            return completion(.failure(BackendError.signedOut))
        }
        let change = user.createProfileChangeRequest()
        change.displayName = name
        change.commitChanges { error in
            if let error = error { return completion(.failure(error)) }
            completion(.success(MultometroUser(firebaseUser: user)))
        }
    }

    static func uploadUser(image: UIImage, completion: @escaping (Response<Bool>) -> Void) {
        guard let user = AuthManager.auth?.currentUser else {
            return completion(.failure(BackendError.signedOut))
        }
        guard let data = image.jpegData(compressionQuality: 0.7), data.count < 5 * 1024 * 1024 else {
            return completion(.failure(BackendError.invalidPhoto))
        }

        guard FirebaseApp.app()?.options.storageBucket != nil else {
            return completion(.failure(BackendError.photoStorageNotConfigured))
        }
        let photo = Storage.storage().reference().child("avatars/\(user.uid).jpg")
        let metadata = StorageMetadata()
        metadata.contentType = "image/jpeg"
        photo.putData(data, metadata: metadata) { _, error in
            if let error = error { return completion(.failure(error)) }
            photo.downloadURL { url, error in
                if let error = error { return completion(.failure(error)) }
                guard let url = url else { return completion(.failure(BackendError.incompleteResponse)) }
                let change = user.createProfileChangeRequest()
                change.photoURL = url
                change.commitChanges { error in
                    if let error = error { return completion(.failure(error)) }
                    completion(.success(true))
                }
            }
        }
    }
}
