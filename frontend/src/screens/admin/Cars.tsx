import { SectionList, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';

function AdminSettingsItems({ item, index, section }: { item: any; index: number; section: any }) {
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

export default function AdminCars() {
  const data = [
    {
      title: 'Cars',
      data: ['Test'],
    },
    { title: 'Users', data: ['Test', 'fasF'] },
  ];

  return (
    <View style={styles.container}>
      <SectionList
        sections={data}
        style={styles.sectionList}
        keyExtractor={(item, index) => item + index}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.header}>
            <Text selectable={false} style={styles.headerText}>
              {title}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <AdminSettingsItems key={index} item={item} index={index} section={section} />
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
    borderWidth: 1,
    borderRadius: 15,
    width: 625,
    marginVertical: 40,
    backgroundColor: Config.ACCENT_COLOR,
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
