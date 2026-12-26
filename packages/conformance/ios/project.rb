require 'xcodeproj'

# Writes an Xcode project that only holds the acceptance test. It drives the app by its bundle id.
# Usage: ruby project.rb <folder with Acceptance.swift>
folder = File.expand_path(ARGV.fetch(0))
project = Xcodeproj::Project.new(File.join(folder, 'Acceptance.xcodeproj'))
target = project.new_target(:ui_test_bundle, 'Acceptance', :ios, '15.1')
target.add_file_references([project.new_file(File.join(folder, 'Acceptance.swift'))])
target.build_configurations.each do |config|
  config.build_settings.merge!(
    'PRODUCT_BUNDLE_IDENTIFIER' => 'dev.monok.acceptance',
    'GENERATE_INFOPLIST_FILE' => 'YES',
    'SWIFT_VERSION' => '5.0',
    'CODE_SIGNING_ALLOWED' => 'NO'
  )
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_test_target(target)
scheme.save_as(project.path, 'Acceptance')
