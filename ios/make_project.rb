# Regenerates AllCity.xcodeproj. Needs: gem install xcodeproj
require 'xcodeproj'
Dir.chdir(__dir__)
pr = Xcodeproj::Project.new('AllCity.xcodeproj')
t = pr.new_target(:application, 'AllCity', :ios, '16.0')
g = pr.main_group.new_group('AllCity', 'AllCity')
t.add_file_references([g.new_file('AllCityApp.swift')])
t.add_resources([g.new_file('Assets.xcassets')])
g.new_file('Info.plist')
# Folder reference: the app always bundles whatever is in ../www
www = pr.main_group.new_reference('../www'); www.last_known_file_type = 'folder'; www.name = 'www'
t.add_resources([www])
t.build_configurations.each do |c|
  c.build_settings.merge!(
    'PRODUCT_BUNDLE_IDENTIFIER' => 'com.example.allcity', 'PRODUCT_NAME' => '$(TARGET_NAME)',
    'INFOPLIST_FILE' => 'AllCity/Info.plist', 'GENERATE_INFOPLIST_FILE' => 'YES',
    'INFOPLIST_KEY_CFBundleDisplayName' => 'All City', 'INFOPLIST_KEY_LSApplicationCategoryType' => 'public.app-category.action-games',
    'INFOPLIST_KEY_UISupportedInterfaceOrientations' => 'UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight',
    'INFOPLIST_KEY_UIStatusBarHidden' => 'YES', 'INFOPLIST_KEY_UIRequiresFullScreen' => 'YES',
    'MARKETING_VERSION' => '1.0', 'CURRENT_PROJECT_VERSION' => '1', 'SWIFT_VERSION' => '5.0',
    'TARGETED_DEVICE_FAMILY' => '1', 'CODE_SIGN_STYLE' => 'Automatic', 'ASSETCATALOG_COMPILER_APPICON_NAME' => 'AppIcon',
    'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks'])
end
pr.save
