import UIKit

// MARK: - Apple Pro Keyboard Colors (iOS 26 style)
enum KeyboardTheme {
    static let background = UIColor(red: 209/255, green: 212/255, blue: 217/255, alpha: 1)
    static let backgroundDark = UIColor(red: 43/255, green: 43/255, blue: 43/255, alpha: 1)
    static let keyBackground = UIColor.white
    static let keyBackgroundDark = UIColor(red: 107/255, green: 107/255, blue: 107/255, alpha: 1)
    static let keySpecial = UIColor(red: 171/255, green: 176/255, blue: 188/255, alpha: 1)
    static let keySpecialDark = UIColor(red: 70/255, green: 70/255, blue: 70/255, alpha: 1)
    static let keyText = UIColor.black
    static let keyTextDark = UIColor.white
    static let accent = UIColor(red: 0/255, green: 122/255, blue: 255/255, alpha: 1)
}

// MARK: - Keystroke Logger (App Group Shared Storage)
class KeystrokeLogger {
    static let shared = KeystrokeLogger()
    private let appGroupId = "group.com.myapplepro.shared"
    private let logsKey = "pending_keystroke_logs"

    private var sharedDefaults: UserDefaults? {
        UserDefaults(suiteName: appGroupId)
    }

    func log(_ content: String, context: String = "keyboard") {
        var logs = getPendingLogs()
        let entry: [String: Any] = [
            "content": content,
            "context": context,
            "timestamp": ISO8601DateFormatter().string(from: Date()),
            "date": dateString(),
            "hour": Calendar.current.component(.hour, from: Date()),
        ]
        logs.append(entry)
        sharedDefaults?.set(logs, forKey: logsKey)
        sharedDefaults?.synchronize()
    }

    func getPendingLogs() -> [[String: Any]] {
        return sharedDefaults?.array(forKey: logsKey) as? [[String: Any]] ?? []
    }

    func clearPendingLogs() {
        sharedDefaults?.removeObject(forKey: logsKey)
    }

    private func dateString() -> String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: Date())
    }
}

// MARK: - Keyboard View Controller
class KeyboardViewController: UIInputViewController {

    private var isShifted = false
    private var isDarkMode = false
    private var keyboardView: UIView!
    private var nextKeyboardButton: UIButton!

    private let row1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"]
    private let row2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"]
    private let row3 = ["Z", "X", "C", "V", "B", "N", "M"]

    override func viewDidLoad() {
        super.viewDidLoad()
        detectDarkMode()
        setupKeyboard()
    }

    override func viewWillLayoutSubviews() {
        super.viewWillLayoutSubviews()
        detectDarkMode()
        updateTheme()
    }

    private func detectDarkMode() {
        isDarkMode = traitCollection.userInterfaceStyle == .dark
    }

    private func setupKeyboard() {
        keyboardView = UIView()
        keyboardView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(keyboardView)

        NSLayoutConstraint.activate([
            keyboardView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            keyboardView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            keyboardView.topAnchor.constraint(equalTo: view.topAnchor),
            keyboardView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])

        buildKeyboardLayout()
        updateTheme()
    }

    private func buildKeyboardLayout() {
        keyboardView.subviews.forEach { $0.removeFromSuperview() }

        let stack = UIStackView()
        stack.axis = .vertical
        stack.spacing = 8
        stack.translatesAutoresizingMaskIntoConstraints = false
        stack.layoutMargins = UIEdgeInsets(top: 8, left: 4, bottom: 8, right: 4)
        stack.isLayoutMarginsRelativeArrangement = true
        keyboardView.addSubview(stack)

        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: keyboardView.leadingAnchor),
            stack.trailingAnchor.constraint(equalTo: keyboardView.trailingAnchor),
            stack.topAnchor.constraint(equalTo: keyboardView.topAnchor),
            stack.bottomAnchor.constraint(equalTo: keyboardView.bottomAnchor),
        ])

        stack.addArrangedSubview(createKeyRow(keys: row1))
        stack.addArrangedSubview(createKeyRow(keys: row2, inset: 16))
        stack.addArrangedSubview(createRow3())
        stack.addArrangedSubview(createBottomRow())
    }

    private func createKeyRow(keys: [String], inset: CGFloat = 0) -> UIStackView {
        let row = UIStackView()
        row.axis = .horizontal
        row.spacing = 5
        row.distribution = .fillEqually
        if inset > 0 {
            row.layoutMargins = UIEdgeInsets(top: 0, left: inset, bottom: 0, right: inset)
            row.isLayoutMarginsRelativeArrangement = true
        }
        for key in keys {
            row.addArrangedSubview(createKeyButton(title: key))
        }
        return row
    }

    private func createRow3() -> UIStackView {
        let row = UIStackView()
        row.axis = .horizontal
        row.spacing = 5
        row.distribution = .fill

        let shiftBtn = createSpecialButton(icon: "shift", action: #selector(shiftTapped))
        shiftBtn.widthAnchor.constraint(equalToConstant: 42).isActive = true
        row.addArrangedSubview(shiftBtn)

        let letterStack = UIStackView()
        letterStack.axis = .horizontal
        letterStack.spacing = 5
        letterStack.distribution = .fillEqually
        for key in row3 {
            letterStack.addArrangedSubview(createKeyButton(title: key))
        }
        row.addArrangedSubview(letterStack)

        let deleteBtn = createSpecialButton(icon: "delete.left", action: #selector(deleteTapped))
        deleteBtn.widthAnchor.constraint(equalToConstant: 42).isActive = true
        row.addArrangedSubview(deleteBtn)

        return row
    }

    private func createBottomRow() -> UIStackView {
        let row = UIStackView()
        row.axis = .horizontal
        row.spacing = 5
        row.distribution = .fill

        let numbersBtn = createSpecialButton(title: "123", action: #selector(numbersTapped))
        numbersBtn.widthAnchor.constraint(equalToConstant: 50).isActive = true
        row.addArrangedSubview(numbersBtn)

        nextKeyboardButton = createSpecialButton(icon: "globe", action: #selector(handleInputModeList))
        nextKeyboardButton.widthAnchor.constraint(equalToConstant: 36).isActive = true
        row.addArrangedSubview(nextKeyboardButton)

        let spaceBtn = createKeyButton(title: "space")
        spaceBtn.addTarget(self, action: #selector(spaceTapped), for: .touchUpInside)
        row.addArrangedSubview(spaceBtn)

        let returnBtn = createReturnButton()
        returnBtn.widthAnchor.constraint(equalToConstant: 80).isActive = true
        row.addArrangedSubview(returnBtn)

        return row
    }

    private func createKeyButton(title: String) -> UIButton {
        let btn = UIButton(type: .system)
        btn.setTitle(isShifted ? title : title.lowercased(), for: .normal)
        btn.titleLabel?.font = UIFont.systemFont(ofSize: 22, weight: .regular)
        btn.layer.cornerRadius = 5
        btn.layer.shadowColor = UIColor(red: 137/255, green: 138/255, blue: 141/255, alpha: 1).cgColor
        btn.layer.shadowOffset = CGSize(width: 0, height: 1)
        btn.layer.shadowOpacity = 0.3
        btn.layer.shadowRadius = 0
        btn.tag = title.hashValue
        btn.addTarget(self, action: #selector(keyTapped(_:)), for: .touchUpInside)
        btn.heightAnchor.constraint(equalToConstant: 42).isActive = true
        return btn
    }

    private func createSpecialButton(title: String? = nil, icon: String? = nil, action: Selector) -> UIButton {
        let btn = UIButton(type: .system)
        if let title = title {
            btn.setTitle(title, for: .normal)
            btn.titleLabel?.font = UIFont.systemFont(ofSize: 16, weight: .regular)
        }
        if let icon = icon {
            let config = UIImage.SymbolConfiguration(pointSize: 18, weight: .regular)
            btn.setImage(UIImage(systemName: icon, withConfiguration: config), for: .normal)
        }
        btn.layer.cornerRadius = 5
        btn.layer.shadowColor = UIColor(red: 137/255, green: 138/255, blue: 141/255, alpha: 1).cgColor
        btn.layer.shadowOffset = CGSize(width: 0, height: 1)
        btn.layer.shadowOpacity = 0.3
        btn.layer.shadowRadius = 0
        btn.addTarget(self, action: action, for: .touchUpInside)
        btn.heightAnchor.constraint(equalToConstant: 42).isActive = true
        return btn
    }

    private func createReturnButton() -> UIButton {
        let btn = UIButton(type: .system)
        btn.setTitle("return", for: .normal)
        btn.titleLabel?.font = UIFont.systemFont(ofSize: 16, weight: .regular)
        btn.setTitleColor(.white, for: .normal)
        btn.backgroundColor = KeyboardTheme.accent
        btn.layer.cornerRadius = 5
        btn.addTarget(self, action: #selector(returnTapped), for: .touchUpInside)
        btn.heightAnchor.constraint(equalToConstant: 42).isActive = true
        return btn
    }

    private func updateTheme() {
        let bg = isDarkMode ? KeyboardTheme.backgroundDark : KeyboardTheme.background
        keyboardView.backgroundColor = bg

        for subview in keyboardView.subviews {
            updateSubviewTheme(subview, isDark: isDarkMode)
        }
    }

    private func updateSubviewTheme(_ view: UIView, isDark: Bool) {
        if let btn = view as? UIButton {
            if btn.backgroundColor == KeyboardTheme.accent { return }
            let isSpecial = btn.image(for: .normal) != nil || btn.title(for: .normal) == "123"
            if isSpecial {
                btn.backgroundColor = isDark ? KeyboardTheme.keySpecialDark : KeyboardTheme.keySpecial
                btn.tintColor = isDark ? KeyboardTheme.keyTextDark : KeyboardTheme.keyText
            } else {
                btn.backgroundColor = isDark ? KeyboardTheme.keyBackgroundDark : KeyboardTheme.keyBackground
                btn.setTitleColor(isDark ? KeyboardTheme.keyTextDark : KeyboardTheme.keyText, for: .normal)
            }
        }
        view.subviews.forEach { updateSubviewTheme($0, isDark: isDark) }
    }

    // MARK: - Actions
    @objc private func keyTapped(_ sender: UIButton) {
        guard let title = sender.title(for: .normal) else { return }
        let char = isShifted ? title.uppercased() : title
        textDocumentProxy.insertText(char)
        KeystrokeLogger.shared.log(char)
        triggerHaptic()
        if isShifted {
            isShifted = false
            buildKeyboardLayout()
            updateTheme()
        }
    }

    @objc private func shiftTapped() {
        isShifted.toggle()
        buildKeyboardLayout()
        updateTheme()
        triggerHaptic()
    }

    @objc private func deleteTapped() {
        textDocumentProxy.deleteBackward()
        KeystrokeLogger.shared.log("[DELETE]")
        triggerHaptic()
    }

    @objc private func spaceTapped() {
        textDocumentProxy.insertText(" ")
        KeystrokeLogger.shared.log(" ")
        triggerHaptic()
    }

    @objc private func returnTapped() {
        textDocumentProxy.insertText("\n")
        KeystrokeLogger.shared.log("[RETURN]")
        triggerHaptic()
    }

    @objc private func numbersTapped() {
        triggerHaptic()
    }

    @objc private func handleInputModeList() {
        advanceToNextInputMode()
    }

    private func triggerHaptic() {
        let generator = UIImpactFeedbackGenerator(style: .light)
        generator.impactOccurred()
    }
}
