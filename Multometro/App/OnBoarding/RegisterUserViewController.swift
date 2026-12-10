//
//  RegisterViewController.swift
//  Multometro
//
//  Created by George Gomes on 10/11/18.
//  Copyright © 2018 CrowCode. All rights reserved.
//

import UIKit
import Rswift

class RegisterUserViewController: UIViewController {
    
    @IBOutlet weak var constraintToBot: NSLayoutConstraint!
    @IBOutlet weak var fieldsView: UIView!   
    @IBOutlet private weak var vwFields: UIView! {
        didSet {
            vwFields.roundedCornerColor(radius: roundRadius)
        }
    }
    @IBOutlet weak var nameTextField: UITextField! {
        didSet {
            nameTextField.roundedCornerColor(radius: roundRadius)
        }
    }
    @IBOutlet weak var btSkip: UIButton! {
        didSet {
            btSkip.roundedCornerColor(radius: roundRadius)
        }
    }
    @IBOutlet weak var btSave: UIButton! {
        didSet {
            btSave.roundedCornerColor(radius: roundRadius)
        }
    }
    
    private let roundRadius: CGFloat = 8.0
    
    override func viewDidLoad() {
    }
    
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        hideKeyboardWhenTappedAround()
        
        self.navigationController?.setNavigationBarHidden(true, animated: animated)
    }
        
    @IBAction func didTapSkip(_ sender: Any) {
        openApp()
    }
    
    @IBAction func didTapSaveUser(_ sender: Any) {
        guard let name = nameTextField.text else { return }
        setUserName(with: name)
    }
    
    func setUserName(with name: String) {
        sync(with: name)
    }
    
    func sync(with name: String) {
        if name.count <= 3 {
            alertSimpleMessage(message: "choose a name with more than 2 letters")
        } else {
            showLoader()
            UserRequester.uploadUser(name: name) {res in
                switch res {
                case .success:
                    self.dismissLoader()
                    self.openApp()
                case .failure(_):
                    self.dismissLoader()
                    self.alertSimpleMessage(message: "Error when save the user")
                }
            }
        }
    }

    func openApp() {
        guard let window = UIApplication.shared.keyWindow else { return }
        let mainStoryboard: UIStoryboard = R.storyboard.main()
        guard let tabBarController = mainStoryboard.instantiateViewController(withIdentifier: R.string.strings.mainIdentifier()) as? UITabBarController else { return }
        window.rootViewController = tabBarController
        
        UIView.transition(with: window, duration: 0.4, options: .transitionCrossDissolve, animations: {
            window.rootViewController = tabBarController
        }, completion: nil)
    }
}
