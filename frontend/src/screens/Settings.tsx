import { Pressable, SectionList, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../utils/Config';
import useAccount from '../hooks/Account';
import { useNavigate } from 'react-router-dom';

function SettingsItems({ item, index, section }: { item: any; index: number; section: any }) {
  const isLastItem = index === section?.data?.length - 1;

  return (
    <View
      key={index}
      style={[styles.itemContainer, isLastItem ? styles.sectionEnd : styles.section]}
    >
      <Text selectable={false}>{item}</Text>
    </View>
  );
}

export default function Settings() {
  const account = useAccount();
  const navigate = useNavigate();

  const data = [
    {
      title: 'Account',
      data: [
        <Pressable onPress={() => navigate('profile')}>
          <Text>{'Profile'}</Text>
        </Pressable>,
        <Pressable onPress={() => navigate('password-reset')}>
          <Text>{'Change Password'}</Text>
        </Pressable>,
      ],
    },
    {
      title: 'Settings',
      data: [
        <Pressable onPress={() => navigate('preferences')}>
          <Text>{'Preferences'}</Text>
        </Pressable>,
        <Pressable onPress={() => navigate('cards')}>
          <Text>{'Cards'}</Text>
        </Pressable>,
      ],
    },
    ...(account?.role === 'admin'
      ? [
          {
            title: 'Admin',
            data: [
              <Pressable onPress={() => navigate('/admin/cars')}>
                <Text>{'Cars'}</Text>
              </Pressable>,
              <Pressable onPress={() => navigate('/admin/users')}>
                <Text>{'Users'}</Text>
              </Pressable>,
            ],
          },
        ]
      : []),
  ];

  return (
    <View style={styles.container}>
      <SectionList
        sections={data || []}
        style={styles.sectionList}
        keyExtractor={(item, index) => `${index}`}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.header}>
            <Text selectable={false} style={styles.headerText}>
              {title}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <SettingsItems key={index} item={item} index={index} section={section} />
        )}
      />
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 15,
    width: 625,
    marginVertical: 40,
    backgroundColor: Config.ACCENT_COLOR,
    boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
    height: '80%',
  },
  header: {
    backgroundColor: Config.PRIMARY_COLOR,
    paddingHorizontal: 20,
    paddingVertical: 10,
    minWidth: 500,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    marginTop: 20,
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 30,
    color: 'white',
  },
  itemContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  section: {
    borderBottomWidth: 1,
    borderColor: Config.DISABLE_COLOR,
  },
  sectionEnd: {
    marginBottom: 15,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
});
