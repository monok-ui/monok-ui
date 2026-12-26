import XCTest

/// Drives the installed app the way a finger would. The steps match ../android/check.mjs.
final class Acceptance: XCTestCase {
  private let app = XCUIApplication(bundleIdentifier: "dev.monok.probe")

  override func setUp() {
    continueAfterFailure = false
    app.launch()
    logs("ready")
  }

  /// The control with this name. A field's title carries the same name, so plain text is left out.
  private func named(_ name: String) -> XCUIElement {
    let match = NSPredicate(
      format: "(label == %@ OR label BEGINSWITH %@) AND elementType != %d",
      name, name + ",", XCUIElement.ElementType.staticText.rawValue)
    return app.descendants(matching: .any).matching(match).firstMatch
  }
  private func containing(_ text: String) -> XCUIElement {
    let match = NSPredicate(format: "label CONTAINS %@ OR value CONTAINS %@", text, text)
    return app.descendants(matching: .any).matching(match).firstMatch
  }
  private func log(_ value: String) -> XCUIElement { app.staticTexts["log:" + value] }

  private func tap(_ name: String, line: UInt = #line) {
    let element = named(name)
    XCTAssert(element.waitForExistence(timeout: 8), "\"\(name)\" is not on screen", line: line)
    // A plain tap() may scroll or pick another spot. A finger presses the middle of what it sees.
    element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
  }
  /// Types one letter at a time and waits for each. A whole word at once loses letters on a slow Mac,
  /// even in React Native's own field.
  private func type(_ text: String, into name: String, line: UInt = #line) {
    let field = app.textFields[name]
    XCTAssert(app.keyboards.firstMatch.waitForExistence(timeout: 8), "no keyboard", line: line)
    var typed = ""
    for letter in text {
      typed.append(letter)
      app.typeText(String(letter))
      until("\"\(typed)\" in \(name)", line: line) { field.value as? String == typed }
    }
  }
  private func tapOutside() {
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.9)).tap()
  }
  private func appears(_ text: String, line: UInt = #line) {
    XCTAssert(containing(text).waitForExistence(timeout: 8), "\"\(text)\" did not appear", line: line)
  }
  private func leaves(_ text: String, line: UInt = #line) {
    XCTAssert(containing(text).waitForNonExistence(timeout: 8), "\"\(text)\" did not go away", line: line)
  }
  private func logs(_ value: String, line: UInt = #line) {
    XCTAssert(log(value).waitForExistence(timeout: 15), "the log does not say \(value)", line: line)
  }
  private func until(_ what: String, line: UInt = #line, _ test: () -> Bool) {
    let end = Date().addingTimeInterval(8)
    while !test() {
      if Date() > end { return XCTFail("Expected: \(what)", line: line) }
      RunLoop.current.run(until: Date().addingTimeInterval(0.1))
    }
  }

  func testSelect() {
    tap("Fruit")
    tap("Banana")
    logs("select-banana")
    leaves("Cherry")
    tap("Fruit")
    appears("Cherry")
    tapOutside()
    leaves("Cherry")
    logs("select-banana")
  }

  func testCombobox() {
    tap("Search")
    appears("Durian")
    type("ap", into: "Search")
    leaves("Durian")
    tap("Apricot")
    logs("combo-apricot")
    until("the keyboard to close") { app.keyboards.count == 0 }
    tap("Search")
    appears("Durian")
  }

  func testInput() {
    tap("Email")
    type("hello", into: "Email")
    tap("Clear")
    leaves("hello")
  }

  func testCheckbox() {
    tap("Accept terms")
    logs("check-true")
    until("a checked box") { isOn(named("Accept terms")) }
  }

  func testSwitch() {
    tap("Alerts")
    logs("switch-true")
    until("the switch to be on") { isOn(named("Alerts")) }
  }

  /// VoiceOver reads "1" as on for a switch, and "checkbox, checked" for a checkbox.
  private func isOn(_ element: XCUIElement) -> Bool {
    ["1", "checkbox, checked"].contains(element.value as? String ?? "")
  }

  func testMenu() {
    tap("Actions")
    tap("Edit")
    logs("menu-edit")
    tap("Actions")
    appears("Delete")
    tapOutside()
    leaves("Delete")
  }

  func testPopover() {
    tap("Details")
    appears("Popover text")
    tapOutside()
    leaves("Popover text")
    logs("ready")
  }

  func testTooltip() {
    named("Hold me").press(forDuration: 0.9)
    appears("Tooltip text")
    leaves("Tooltip text")
  }

  func testDialog() {
    tap("Invite")
    appears("Invite a teammate")
    // The container of the page still lists its texts, but VoiceOver cannot reach any of them.
    until("the page to be hidden from VoiceOver") { !log("dialog-true-").exists && !named("Actions").exists }
    tap("Role")
    appears("Editor")
    tap("Editor")
    leaves("Viewer")
    appears("Invite a teammate")
    // The backdrop has the same name and fills the screen.
    let corner = app.buttons.matching(NSPredicate(format: "label == 'Close'")).allElementsBoundByIndex
      .first { $0.frame.width < 60 }
    XCTAssertNotNil(corner, "no close button in the corner")
    corner?.tap()
    logs("dialog-false-close-trigger")
    XCTAssert(named("Actions").exists, "the page is not back for VoiceOver")
  }

  func testToast() {
    tap("Toast")
    appears("Saved it")
  }

  func testTabs() {
    tap("Two")
    appears("Panel two")
    until("the tab to be selected") { named("Two").isSelected }
  }
}
